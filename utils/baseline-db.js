const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SITES = ['medical', 'dental', 'vision'];
const FOLDER_PATTERN = /^\d{8}-\d{6}(-\d+)?$/;
const MAX_LABEL = 80;

const baselinesDir = (root) => path.join(root, 'baselines');
const dbFile = (root) => path.join(baselinesDir(root), 'baselines.db');
const captureDir = (root, site, folder) => path.join(baselinesDir(root), `baseline-${site}`, folder);
const comparisonDir = (root, site, folder) => path.join(baselinesDir(root), 'comparisons', `baseline-${site}`, folder);

function stamp(date = new Date()) {
    return date.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
}

function uniqueFolder(parent, wanted) {
    let name = wanted, n = 1;
    while (fs.existsSync(path.join(parent, name))) name = `${wanted}-${++n}`;
    return name;
}

function openDatabase(file) {
    const emit = process.emitWarning;
    process.emitWarning = (w, ...rest) => { if (!/SQLite/i.test(String(w && w.message || w))) return emit.call(process, w, ...rest); };
    let DatabaseSync;
    try { ({ DatabaseSync } = require('node:sqlite')); } finally { process.emitWarning = emit; }
    const db = new DatabaseSync(file);
    db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
    return db;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS captures (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    site         TEXT NOT NULL,
    folder       TEXT NOT NULL,
    environment  TEXT NOT NULL,
    base_url     TEXT,
    label        TEXT,
    captured_at  TEXT NOT NULL,
    commit_sha   TEXT,
    platform     TEXT,
    shot_count   INTEGER NOT NULL DEFAULT 0,
    status       TEXT NOT NULL DEFAULT 'running',
    UNIQUE (site, folder)
);
CREATE TABLE IF NOT EXISTS shots (
    capture_id   INTEGER NOT NULL REFERENCES captures(id) ON DELETE CASCADE,
    name         TEXT NOT NULL,
    kind         TEXT NOT NULL,
    rel_path     TEXT NOT NULL,
    sha256       TEXT,
    bytes        INTEGER,
    width        INTEGER,
    height       INTEGER,
    carried_over INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (capture_id, name, kind)
);
CREATE TABLE IF NOT EXISTS comparisons (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    site                 TEXT NOT NULL,
    folder               TEXT NOT NULL,
    environment          TEXT NOT NULL,
    base_url             TEXT,
    baseline_capture_id  INTEGER REFERENCES captures(id) ON DELETE SET NULL,
    compared_at          TEXT NOT NULL,
    finished_at          TEXT,
    total                INTEGER NOT NULL DEFAULT 0,
    passed               INTEGER NOT NULL DEFAULT 0,
    failed               INTEGER NOT NULL DEFAULT 0,
    skipped              INTEGER NOT NULL DEFAULT 0,
    status               TEXT NOT NULL DEFAULT 'running',
    UNIQUE (site, folder)
);
CREATE TABLE IF NOT EXISTS comparison_results (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    comparison_id  INTEGER NOT NULL REFERENCES comparisons(id) ON DELETE CASCADE,
    test_title     TEXT NOT NULL,
    status         TEXT NOT NULL,
    duration_ms    INTEGER,
    error          TEXT,
    notes          TEXT
);
CREATE TABLE IF NOT EXISTS comparison_images (
    comparison_id  INTEGER NOT NULL REFERENCES comparisons(id) ON DELETE CASCADE,
    result_id      INTEGER REFERENCES comparison_results(id) ON DELETE CASCADE,
    name           TEXT NOT NULL,
    rel_path       TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ignored_results (
    result_id   INTEGER PRIMARY KEY REFERENCES comparison_results(id) ON DELETE CASCADE,
    reason      TEXT NOT NULL,
    ignored_by  TEXT NOT NULL,
    ignored_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS captures_site_time ON captures (site, environment, captured_at);
CREATE INDEX IF NOT EXISTS comparisons_site_time ON comparisons (site, compared_at);
`;

function pngSize(file) {
    try {
        const fd = fs.openSync(file, 'r');
        const head = Buffer.alloc(24);
        fs.readSync(fd, head, 0, 24, 0);
        fs.closeSync(fd);
        if (head.toString('ascii', 1, 4) !== 'PNG') return {};
        return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
    } catch { return {}; }
}

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// A capture holds the desktop files at the top and the phone's under phone/.
function captureFiles(dir) {
    return ['', 'phone'].flatMap((sub) => {
        const at = path.join(dir, sub);
        return fs.existsSync(at) ? fs.readdirSync(at).filter((f) => f.endsWith('.png') || f.endsWith('.inventory.json')).map((f) => (sub ? `${sub}/${f}` : f)) : [];
    });
}

function indexCaptureFiles(db, root, row, since) {
    const dir = captureDir(root, row.site, row.folder);
    const files = captureFiles(dir);
    db.prepare('DELETE FROM shots WHERE capture_id = ?').run(row.id);
    const insert = db.prepare('INSERT INTO shots (capture_id, name, kind, rel_path, sha256, bytes, width, height, carried_over) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    let screenshots = 0, pages = 0;
    for (const f of files) {
        const kind = f.endsWith('.png') ? 'screenshot' : f.endsWith('.inventory.json') ? 'inventory' : '';
        if (!kind) continue;
        const name = f.replace(/\.inventory\.json$|\.png$/, '');
        const file = path.join(dir, f);
        const hash = sha256(file);
        const size = kind === 'screenshot' ? pngSize(file) : {};
        const same = since !== undefined && fs.statSync(file).mtimeMs < since;
        insert.run(row.id, name, kind, path.relative(baselinesDir(root), file), hash, fs.statSync(file).size, size.width ?? null, size.height ?? null, same ? 1 : 0);
        if (kind === 'screenshot') screenshots++;
        if (kind === 'screenshot' && f.startsWith('phone/') === (row.device === 'phone')) pages++;
    }
    db.prepare('UPDATE captures SET shot_count = ? WHERE id = ?').run(pages, row.id);
    return screenshots;
}

function importLegacyBaselines(db, root) {
    for (const site of SITES) {
        const dir = path.join(baselinesDir(root), `baseline-${site}`);
        if (!fs.existsSync(dir)) continue;
        const loose = fs.readdirSync(dir).filter((f) => (f.endsWith('.png') || f.endsWith('.inventory.json')) && fs.statSync(path.join(dir, f)).isFile());
        if (!loose.length) continue;
        const newest = new Date(Math.max(...loose.map((f) => fs.statSync(path.join(dir, f)).mtimeMs)));
        const folder = uniqueFolder(dir, stamp(newest));
        fs.mkdirSync(path.join(dir, folder), { recursive: true });
        for (const f of loose) fs.renameSync(path.join(dir, f), path.join(dir, folder, f));
        const info = db.prepare('INSERT INTO captures (site, folder, environment, label, captured_at, platform, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
            .run(site, folder, 'onprem', 'Imported from the earlier baselines/ layout', newest.toISOString(), process.platform, 'complete');
        indexCaptureFiles(db, root, { id: Number(info.lastInsertRowid), site, folder });
    }
}

function addColumn(db, table, column, type) {
    if (!db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}

const currentStage = () => (process.env.BASELINE_STAGE === 'staging' ? 'staging' : 'prod');

function open(root) {
    fs.mkdirSync(baselinesDir(root), { recursive: true });
    const db = openDatabase(dbFile(root));
    db.exec(SCHEMA);
    addColumn(db, 'captures', 'stage', "TEXT NOT NULL DEFAULT 'prod'");
    addColumn(db, 'comparisons', 'stage', "TEXT NOT NULL DEFAULT 'prod'");
    addColumn(db, 'comparisons', 'full_run', 'INTEGER NOT NULL DEFAULT 0');
    // Desktop and mobile are captured, compared and signed off separately. Earlier runs count as desktop.
    addColumn(db, 'captures', 'device', "TEXT NOT NULL DEFAULT 'desktop'");
    addColumn(db, 'captures', 'screen', 'TEXT'); // mobile captures: width x height
    addColumn(db, 'comparisons', 'device', "TEXT NOT NULL DEFAULT 'desktop'");
    addColumn(db, 'comparison_results', 'device', "TEXT NOT NULL DEFAULT 'desktop'");
    importLegacyBaselines(db, root);
    return db;
}

function openIfExists(root) {
    if (!fs.existsSync(dbFile(root))) return undefined;
    return open(root);
}

function withDb(root, fn, fallback) {
    let db;
    try { db = open(root); return fn(db); } catch (e) { if (fallback !== undefined) return fallback; throw e; } finally { try { db && db.close(); } catch { } }
}

const DEFAULT_MOBILE_SCREEN = '390x844';

// A new mobile capture uses the size chosen under Admin. A comparison uses the size its capture was taken at,
// because screenshots of two different sizes can never match.
function resolveMobileScreen(root, site, folder, { capture }) {
    const key = `BASELINE_SCREEN_${site.toUpperCase()}`;
    if (process.env[key]) return process.env[key];
    const taken = capture ? undefined : withDb(root, (db) => { const row = getCapture(db, site, folder); return row && (row.screen || DEFAULT_MOBILE_SCREEN); }, null);
    const wanted = taken || process.env.BASELINE_MOBILE_SCREEN || DEFAULT_MOBILE_SCREEN;
    return (process.env[key] = /^\d{3}x\d{3,4}$/.test(wanted) ? wanted : DEFAULT_MOBILE_SCREEN);
}

function latestCapture(db, site, environment = 'onprem', stage = currentStage(), device = 'desktop') {
    return db.prepare(`SELECT * FROM captures WHERE site = ? AND environment = ? AND stage = ? AND device = ? AND status != 'empty' ORDER BY captured_at DESC, id DESC LIMIT 1`).get(site, environment, stage, device);
}

function listCaptures(db, site) {
    return db.prepare(`SELECT * FROM captures WHERE (? IS NULL OR site = ?) AND status != 'empty' ORDER BY captured_at DESC, id DESC`).all(site ?? null, site ?? null);
}

function getCapture(db, site, folder) {
    return db.prepare('SELECT * FROM captures WHERE site = ? AND folder = ?').get(site, folder);
}

function startCapture(db, root, { site, folder, environment, baseUrl, label, commit, stage = currentStage(), device = 'desktop', screen = null }) {
    const dir = captureDir(root, site, folder);
    fs.mkdirSync(dir, { recursive: true });
    const previous = latestCapture(db, site, environment, stage, device);
    const startedMs = Date.now();
    // Screenshots of another screen size are not carried into this capture.
    if (previous && (device !== 'phone' || (previous.screen || DEFAULT_MOBILE_SCREEN) === screen)) {
        const from = captureDir(root, site, previous.folder);
        for (const f of captureFiles(from).filter((x) => x.startsWith('phone/') === (device === 'phone'))) {
            fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
            fs.copyFileSync(path.join(from, f), path.join(dir, f));
            const t = fs.statSync(path.join(from, f)).mtime;
            fs.utimesSync(path.join(dir, f), t, t);
        }
    }
    const info = db.prepare('INSERT INTO captures (site, folder, environment, stage, base_url, label, captured_at, commit_sha, platform, status, device, screen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(site, folder, environment, stage, baseUrl ?? null, label ? String(label).slice(0, MAX_LABEL) : null, new Date().toISOString(), commit ?? null, `${process.platform}/${process.arch}`, 'running', device, screen);
    return { row: { id: Number(info.lastInsertRowid), site, folder, device }, startedMs: startedMs - 1000 };
}

function finishCapture(db, root, started, status) {
    const count = indexCaptureFiles(db, root, started.row, started.startedMs);
    const fresh = db.prepare('SELECT COUNT(*) AS n FROM shots WHERE capture_id = ? AND carried_over = 0').get(started.row.id).n;
    if (!fresh) {
        fs.rmSync(captureDir(root, started.row.site, started.row.folder), { recursive: true, force: true });
        db.prepare('DELETE FROM captures WHERE id = ?').run(started.row.id);
        return { kept: false, count };
    }
    db.prepare('UPDATE captures SET status = ? WHERE id = ?').run(status, started.row.id);
    return { kept: true, count, fresh };
}

function deleteCapture(db, root, site, folder) {
    const row = getCapture(db, site, folder);
    if (!row) return false;
    fs.rmSync(captureDir(root, site, folder), { recursive: true, force: true });
    db.prepare('DELETE FROM captures WHERE id = ?').run(row.id);
    return true;
}

function startComparison(db, root, { site, folder, environment, baseUrl, baselineCaptureId, stage = currentStage(), device = 'desktop' }) {
    fs.mkdirSync(comparisonDir(root, site, folder), { recursive: true });
    const info = db.prepare('INSERT INTO comparisons (site, folder, environment, stage, base_url, baseline_capture_id, compared_at, status, device) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(site, folder, environment, stage, baseUrl ?? null, baselineCaptureId ?? null, new Date().toISOString(), 'running', device);
    return { id: Number(info.lastInsertRowid), site, folder };
}

function finishComparison(db, root, comparison, results, fullRun = false) {
    const count = (s) => results.filter((r) => r.status === s).length;
    const failed = results.filter((r) => r.status === 'failed' || r.status === 'timedOut' || r.status === 'interrupted').length;
    const passed = count('passed') + count('flaky');
    const skipped = results.length - passed - failed;
    const insertResult = db.prepare('INSERT INTO comparison_results (comparison_id, test_title, status, duration_ms, error, notes, device) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertImage = db.prepare('INSERT INTO comparison_images (comparison_id, result_id, name, rel_path) VALUES (?, ?, ?, ?)');
    for (const r of results) {
        const res = insertResult.run(comparison.id, r.title, r.status, r.durationMs ?? null, r.error ? String(r.error).slice(0, 2000) : null, r.notes || null, r.device || 'desktop');
        for (const img of r.images || []) insertImage.run(comparison.id, Number(res.lastInsertRowid), img.name, img.relPath);
    }
    db.prepare('UPDATE comparisons SET finished_at = ?, total = ?, passed = ?, failed = ?, skipped = ?, status = ?, full_run = ? WHERE id = ?')
        .run(new Date().toISOString(), results.length, passed, failed, skipped, failed ? 'failed' : 'passed', fullRun ? 1 : 0, comparison.id);
}

function listComparisons(db, site) {
    return db.prepare(`
        SELECT c.*, b.folder AS baseline_folder, b.captured_at AS baseline_captured_at, b.label AS baseline_label
        FROM comparisons c LEFT JOIN captures b ON b.id = c.baseline_capture_id
        WHERE (? IS NULL OR c.site = ?) ORDER BY c.compared_at DESC, c.id DESC`).all(site ?? null, site ?? null);
}

function comparisonResults(db, comparisonId) {
    const results = db.prepare('SELECT * FROM comparison_results WHERE comparison_id = ? ORDER BY id').all(comparisonId);
    const images = db.prepare('SELECT * FROM comparison_images WHERE comparison_id = ? ORDER BY rowid').all(comparisonId);
    // Failures a person inspected and chose to ignore.
    const ignored = new Map(db.prepare('SELECT i.* FROM ignored_results i JOIN comparison_results r ON r.id = i.result_id WHERE r.comparison_id = ?').all(comparisonId)
        .map((i) => [i.result_id, { by: i.ignored_by, at: i.ignored_at, reason: i.reason }]));
    return results.map((r) => ({ ...r, images: images.filter((i) => i.result_id === r.id), ignored: ignored.get(r.id) || null }));
}

const isFailure = (status) => status === 'failed' || status === 'timedOut' || status === 'interrupted';

function ignoreResult(db, resultId, by, reason) {
    db.prepare('INSERT OR REPLACE INTO ignored_results (result_id, reason, ignored_by, ignored_at) VALUES (?, ?, ?, ?)').run(resultId, reason, by, new Date().toISOString());
}
const unignoreResult = (db, resultId) => db.prepare('DELETE FROM ignored_results WHERE result_id = ?').run(resultId);

function deleteComparison(db, root, site, folder) {
    const row = db.prepare('SELECT * FROM comparisons WHERE site = ? AND folder = ?').get(site, folder);
    if (!row) return false;
    fs.rmSync(comparisonDir(root, site, folder), { recursive: true, force: true });
    db.prepare('DELETE FROM comparisons WHERE id = ?').run(row.id);
    return true;
}

function resolveCaptureFolder(root, site, device, { capture }) {
    const key = `BASELINE_FOLDER_${site.toUpperCase()}_${device.toUpperCase()}`;
    if (process.env[key]) return process.env[key];
    let folder;
    if (capture) {
        folder = process.env.BASELINE_NEW_CAPTURE || (process.env.BASELINE_NEW_CAPTURE = stamp());
        if (device === 'phone') folder = `${folder}-1`; // its own folder, even when both sizes are captured at once
        const parent = path.join(baselinesDir(root), `baseline-${site}`);
        if (fs.existsSync(path.join(parent, folder))) folder = uniqueFolder(parent, folder);
    } else {
        const wanted = process.env.BASELINE_CAPTURE;
        if (wanted && !FOLDER_PATTERN.test(wanted)) throw new Error(`BASELINE_CAPTURE must look like 20261215-103000, got "${wanted}".`);
        folder = wanted || withDb(root, (db) => (latestCapture(db, site, 'onprem', currentStage(), device) || {}).folder, undefined) || 'no-baseline';
    }
    process.env[key] = folder;
    return folder;
}

module.exports = {
    SITES, FOLDER_PATTERN, MAX_LABEL, stamp, uniqueFolder, baselinesDir, dbFile, captureDir, comparisonDir,
    open, openIfExists, withDb, resolveCaptureFolder, resolveMobileScreen, DEFAULT_MOBILE_SCREEN, addColumn, currentStage,
    latestCapture, listCaptures, getCapture, startCapture, finishCapture, deleteCapture,
    isFailure, ignoreResult, unignoreResult,
    startComparison, finishComparison, listComparisons, comparisonResults, deleteComparison, indexCaptureFiles,
};
