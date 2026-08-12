#!/usr/bin/env node
// Rebuilds gh-pages/index.html by scanning gh-pages/runs/*/meta.json.
// Usage: node build-pages-index.js <pagesDir> <newRunDir> <sha> <ref> <runId>
const fs = require('fs');
const path = require('path');

const [, , pagesDir, newRunDir, sha, ref, runId] = process.argv;

const runsRoot = path.join(pagesDir, 'runs');
fs.mkdirSync(runsRoot, { recursive: true });

if (newRunDir) {
  const meta = {
    dir: path.basename(newRunDir),
    sha: (sha || '').slice(0, 7),
    ref: ref || '',
    runId: runId || '',
    timestamp: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(pagesDir, newRunDir, 'meta.json'), JSON.stringify(meta, null, 2));
}

const runDirs = fs
  .readdirSync(runsRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()
  .reverse();

const rows = runDirs
  .map((dir) => {
    const metaPath = path.join(runsRoot, dir, 'meta.json');
    let m = { sha: '', ref: '', timestamp: '' };
    if (fs.existsSync(metaPath)) {
      try {
        m = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      } catch {
        // ignore unreadable metadata, still list the run by folder name
      }
    }
    const date = m.timestamp ? `${new Date(m.timestamp).toISOString().replace('T', ' ').slice(0, 19)} UTC` : '';
    return `      <tr>
        <td><a href="runs/${dir}/index.html">${dir}</a></td>
        <td>${m.ref || ''}</td>
        <td>${m.sha || ''}</td>
        <td>${date}</td>
      </tr>`;
  })
  .join('\n');

const latest = runDirs[0];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Playwright Test Reports</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 900px; margin: 40px auto; padding: 0 20px; color: #1a1a1a; }
  h1 { font-size: 1.5rem; }
  table { border-collapse: collapse; width: 100%; margin-top: 1.5rem; }
  th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #ddd; }
  th { background: #f5f5f5; }
  a { color: #0969da; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .latest { font-weight: 600; }
</style>
</head>
<body>
  <h1>Playwright Test Reports</h1>
  ${latest ? `<p><a class="latest" href="runs/${latest}/index.html">View latest report (${latest})</a></p>` : '<p>No runs yet.</p>'}
  <table>
    <thead><tr><th>Run</th><th>Branch</th><th>Commit</th><th>Date</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>
</body>
</html>
`;

fs.writeFileSync(path.join(pagesDir, 'index.html'), html);
console.log(`Index rebuilt with ${runDirs.length} run(s).`);
