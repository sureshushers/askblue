// SQLite index of baseline captures and post-migration comparisons (baselines/baselines.db, built-in node:sqlite).
//
// The screenshots stay ordinary PNG files, because Playwright's toHaveScreenshot reads and writes files:
//   baselines/baseline-<site>/<capture folder>/<name>.png|.inventory.json       one folder per capture run
//   baselines/comparisons/baseline-<site>/<comparison folder>/<files>.png      expected/actual images kept from a compare run
// The database records WHEN each capture and comparison happened, against which environment, and which capture a
// comparison used, so a baseline taken weeks ago can still be compared against whenever AWS is ready.
//
// Plain CommonJS so the Playwright config, the reporter, the specs and the dashboard server can all use it.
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

/** UTC "YYYYMMDD-HHMMSS": sorts in time order, so the newest capture is the last folder name. */
function stamp(date = new Date()) {
    return date.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
}

/** A folder name nobody has used yet for this site under `parent` (two runs in the same second get a -2 suffix). */
function uniqueFolder(parent, wanted) {
    let name = wanted, n = 1;
    while (fs.existsSync(path.join(parent, name))) name = `${wanted}-${++n}`;
    return name;
}

function openDatabase(file) {
    // node:sqlite prints an "experimental" warning on first load; it is noise in every test run.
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
CREATE INDEX IF NOT EXISTS captures_site_time ON captures (site, environment, captured_at);
CREATE INDEX IF NOT EXISTS comparisons_site_time ON comparisons (site, compared_at);
`;

/** Width and height from a PNG's IHDR chunk, without reading the whole image into a decoder. */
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

/**
 * Records every .png / .inventory.json in a capture folder as a `shots` row. With `since` (ms), files last written before it
 * were copied from the previous capture and not re-taken by this run: they are flagged carried_over.
 */
function indexCaptureFiles(db, root, row, since) {
    const dir = captureDir(root, row.site, row.folder);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    db.prepare('DELETE FROM shots WHERE capture_id = ?').run(row.id);
    const insert = db.prepare('INSERT INTO shots (capture_id, name, kind, rel_path, sha256, bytes, width, height, carried_over) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    let screenshots = 0;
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
    }
    db.prepare('UPDATE captures SET shot_count = ? WHERE id = ?').run(screenshots, row.id);
    return screenshots;
}

/**
 * baselines/baseline-<site>/<name>.png|.inventory.json (no capture folder) is the layout from before this database.
 * Move such files into a capture folder and register it, so the first capture is not lost.
 */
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

/** Opens (creating if needed) the database for this repo root and imports a pre-database baselines/ layout once. */
function open(root) {
    fs.mkdirSync(baselinesDir(root), { recursive: true });
    const db = openDatabase(dbFile(root));
    db.exec(SCHEMA);
    importLegacyBaselines(db, root);
    return db;
}

/** Reads without creating anything: undefined when there is no database yet. */
function openIfExists(root) {
    if (!fs.existsSync(dbFile(root))) return undefined;
    return open(root);
}

function withDb(root, fn, fallback) {
    let db;
    try { db = open(root); return fn(db); } catch (e) { if (fallback !== undefined) return fallback; throw e; } finally { try { db && db.close(); } catch { /* already closed */ } }
}

// ---- captures ----

function latestCapture(db, site, environment = 'onprem') {
    return db.prepare(`SELECT * FROM captures WHERE site = ? AND environment = ? AND status != 'empty' ORDER BY captured_at DESC, id DESC LIMIT 1`).get(site, environment);
}

function listCaptures(db, site) {
    return db.prepare(`SELECT * FROM captures WHERE (? IS NULL OR site = ?) AND status != 'empty' ORDER BY captured_at DESC, id DESC`).all(site ?? null, site ?? null);
}

function getCapture(db, site, folder) {
    return db.prepare('SELECT * FROM captures WHERE site = ? AND folder = ?').get(site, folder);
}

/**
 * Starts a capture: creates the folder and row, and seeds the folder with the previous capture's files. A capture that only
 * re-takes a few pages (one test, a tag) is then still a complete baseline, instead of replacing the set with a handful of files.
 */
function startCapture(db, root, { site, folder, environment, baseUrl, label, commit }) {
    const dir = captureDir(root, site, folder);
    fs.mkdirSync(dir, { recursive: true });
    const previous = latestCapture(db, site, environment);
    const startedMs = Date.now();
    if (previous) {
        const from = captureDir(root, site, previous.folder);
        for (const f of fs.existsSync(from) ? fs.readdirSync(from) : []) {
            if (!f.endsWith('.png') && !f.endsWith('.inventory.json')) continue;
            fs.copyFileSync(path.join(from, f), path.join(dir, f)); // a copy, not a link: Playwright overwrites files in place
            const t = fs.statSync(path.join(from, f)).mtime;
            fs.utimesSync(path.join(dir, f), t, t); // keeps "last written" honest, so a file this run re-takes is the only kind newer than startedMs
        }
    }
    const info = db.prepare('INSERT INTO captures (site, folder, environment, base_url, label, captured_at, commit_sha, platform, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(site, folder, environment, baseUrl ?? null, label ? String(label).slice(0, MAX_LABEL) : null, new Date().toISOString(), commit ?? null, `${process.platform}/${process.arch}`, 'running');
    return { row: { id: Number(info.lastInsertRowid), site, folder }, startedMs: startedMs - 1000 };
}

function finishCapture(db, root, started, status) {
    const count = indexCaptureFiles(db, root, started.row, started.startedMs);
    const fresh = db.prepare('SELECT COUNT(*) AS n FROM shots WHERE capture_id = ? AND carried_over = 0').get(started.row.id).n;
    // A run that took nothing new (everything failed before a screenshot) is not worth keeping as a capture.
    if (!fresh) {
        fs.rmSync(captureDir(root, started.row.site, started.row.folder), { recursive: true, force: true });
        db.prepare('DELETE FROM captures WHERE id = ?').run(started.row.id);
        return { kept: false, count };
    }
    db.prepare('UPDATE captures SET status = ? WHERE id = ?').run(status, started.row.id);
    return { kept: true, count, fresh };
}

/** Deletes a capture's files and rows. Comparisons that used it stay, showing "capture deleted". */
function deleteCapture(db, root, site, folder) {
    const row = getCapture(db, site, folder);
    if (!row) return false;
    fs.rmSync(captureDir(root, site, folder), { recursive: true, force: true });
    db.prepare('DELETE FROM captures WHERE id = ?').run(row.id);
    return true;
}

// ---- comparisons ----

function startComparison(db, root, { site, folder, environment, baseUrl, baselineCaptureId }) {
    fs.mkdirSync(comparisonDir(root, site, folder), { recursive: true });
    const info = db.prepare('INSERT INTO comparisons (site, folder, environment, base_url, baseline_capture_id, compared_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(site, folder, environment, baseUrl ?? null, baselineCaptureId ?? null, new Date().toISOString(), 'running');
    return { id: Number(info.lastInsertRowid), site, folder };
}

function finishComparison(db, root, comparison, results) {
    const count = (s) => results.filter((r) => r.status === s).length;
    const failed = results.filter((r) => r.status === 'failed' || r.status === 'timedOut' || r.status === 'interrupted').length;
    const passed = count('passed') + count('flaky');
    const skipped = results.length - passed - failed;
    const insertResult = db.prepare('INSERT INTO comparison_results (comparison_id, test_title, status, duration_ms, error, notes) VALUES (?, ?, ?, ?, ?, ?)');
    const insertImage = db.prepare('INSERT INTO comparison_images (comparison_id, result_id, name, rel_path) VALUES (?, ?, ?, ?)');
    for (const r of results) {
        const res = insertResult.run(comparison.id, r.title, r.status, r.durationMs ?? null, r.error ? String(r.error).slice(0, 2000) : null, r.notes || null);
        for (const img of r.images || []) insertImage.run(comparison.id, Number(res.lastInsertRowid), img.name, img.relPath);
    }
    db.prepare('UPDATE comparisons SET finished_at = ?, total = ?, passed = ?, failed = ?, skipped = ?, status = ? WHERE id = ?')
        .run(new Date().toISOString(), results.length, passed, failed, skipped, failed ? 'failed' : 'passed', comparison.id);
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
    return results.map((r) => ({ ...r, images: images.filter((i) => i.result_id === r.id) }));
}

function deleteComparison(db, root, site, folder) {
    const row = db.prepare('SELECT * FROM comparisons WHERE site = ? AND folder = ?').get(site, folder);
    if (!row) return false;
    fs.rmSync(comparisonDir(root, site, folder), { recursive: true, force: true });
    db.prepare('DELETE FROM comparisons WHERE id = ?').run(row.id);
    return true;
}

// ---- which capture does this run use? (called from playwright.config.ts) ----

/**
 * Folder under baselines/baseline-<site>/ that this run reads from (compare) or writes to (capture).
 * Decided once in the main Playwright process and handed to the workers through environment variables.
 *  - capture:  a new timestamped folder (BASELINE_NEW_CAPTURE is shared by every project in the run)
 *  - compare:  BASELINE_CAPTURE if given, otherwise the newest On-Prem capture for the site
 */
function resolveCaptureFolder(root, site, { capture }) {
    const key = `BASELINE_FOLDER_${site.toUpperCase()}`;
    if (process.env[key]) return process.env[key];
    let folder;
    if (capture) {
        folder = process.env.BASELINE_NEW_CAPTURE || (process.env.BASELINE_NEW_CAPTURE = stamp());
        // Same second, same site: the 2nd run gets a suffix, and its projects share that suffix.
        const parent = path.join(baselinesDir(root), `baseline-${site}`);
        if (fs.existsSync(path.join(parent, folder))) folder = uniqueFolder(parent, folder);
    } else {
        const wanted = process.env.BASELINE_CAPTURE;
        if (wanted && !FOLDER_PATTERN.test(wanted)) throw new Error(`BASELINE_CAPTURE must look like 20261215-103000, got "${wanted}".`);
        folder = wanted || withDb(root, (db) => (latestCapture(db, site) || {}).folder, undefined) || 'no-baseline';
    }
    process.env[key] = folder;
    return folder;
}

module.exports = {
    SITES, FOLDER_PATTERN, MAX_LABEL, stamp, uniqueFolder, baselinesDir, dbFile, captureDir, comparisonDir,
    open, openIfExists, withDb, resolveCaptureFolder,
    latestCapture, listCaptures, getCapture, startCapture, finishCapture, deleteCapture,
    startComparison, finishComparison, listComparisons, comparisonResults, deleteComparison, indexCaptureFiles,
};
