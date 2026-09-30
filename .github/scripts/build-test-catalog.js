#!/usr/bin/env node
// Scans tests/<plan>/*.spec.ts (one subfolder per plan finder - medical, dental,
// vision, ...) for `test('Title', { tag: '@Tag' }, ...)` declarations and emits
// a JSON catalog the dashboard uses to list runnable tests.
// Usage: node build-test-catalog.js <testsDir> <outFile>
const fs = require('fs');
const path = require('path');

const [, , testsDir, outFile] = process.argv;

const TEST_DECL = /^test\(\s*(['"`])((?:\\.|(?!\1).)*)\1\s*,\s*\{\s*tag\s*:\s*(['"`])((?:\\.|(?!\3).)*)\3\s*\}/;

// Recurse so tests/medical/foo.spec.ts, tests/dental/foo.spec.ts, etc. are all found.
function findSpecFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findSpecFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.spec.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = findSpecFiles(testsDir).sort();

const catalog = [];

for (const file of files) {
  const relativePath = path.relative(testsDir, file);
  // First path segment under tests/ is the plan finder this spec belongs to
  // (e.g. "medical" for tests/medical/logic.spec.ts).
  const plan = relativePath.split(path.sep)[0];
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, idx) => {
    const match = TEST_DECL.exec(line.trim());
    if (match) {
      catalog.push({
        title: match[2],
        tag: match[4],
        plan,
        file: relativePath,
        line: idx + 1,
      });
    }
  });
}

fs.writeFileSync(outFile, JSON.stringify(catalog, null, 2) + '\n');
console.log(`Catalogued ${catalog.length} test(s) from ${files.length} file(s).`);
