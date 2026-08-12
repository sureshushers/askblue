#!/usr/bin/env node
// Scans tests/*.spec.ts for `test('Title', { tag: '@Tag' }, ...)` declarations
// and emits a JSON catalog the dashboard uses to list runnable tests.
// Usage: node build-test-catalog.js <testsDir> <outFile>
const fs = require('fs');
const path = require('path');

const [, , testsDir, outFile] = process.argv;

const TEST_DECL = /^test\(\s*(['"`])((?:\\.|(?!\1).)*)\1\s*,\s*\{\s*tag\s*:\s*(['"`])((?:\\.|(?!\3).)*)\3\s*\}/;

const files = fs
  .readdirSync(testsDir)
  .filter((f) => f.endsWith('.spec.ts'))
  .sort();

const catalog = [];

for (const file of files) {
  const lines = fs.readFileSync(path.join(testsDir, file), 'utf8').split('\n');
  lines.forEach((line, idx) => {
    const match = TEST_DECL.exec(line.trim());
    if (match) {
      catalog.push({
        title: match[2],
        tag: match[4],
        file,
        line: idx + 1,
      });
    }
  });
}

fs.writeFileSync(outFile, JSON.stringify(catalog, null, 2) + '\n');
console.log(`Catalogued ${catalog.length} test(s) from ${files.length} file(s).`);
