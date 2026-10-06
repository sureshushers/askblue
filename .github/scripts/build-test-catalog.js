#!/usr/bin/env node
// Builds the dashboard's test catalog from Playwright's own test list, so every
// test is included however it is declared (tag arrays, tag helpers, titles built
// in loops, describe blocks).
//
//   npx playwright test --list --reporter=json > test-list.json
//   node build-test-catalog.js test-list.json test-catalog.json
//
// Each entry: { title, describe, tags, plan, file, line, location }. "plan" is the
// Playwright project (medical/dental/vision); "location" is "medical/x.spec.ts:12",
// which the dashboard sends back to run exactly that test.
const fs = require('fs');

const [, , listFile, outFile] = process.argv;

const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const catalog = [];

function walk(suite, describe) {
    for (const spec of suite.specs || []) {
        const file = spec.file.replace(/^tests\//, '');
        for (const t of spec.tests) {
            catalog.push({
                title: spec.title,
                describe: describe.join(' › '),
                tags: (spec.tags || []).map((tag) => (tag.startsWith('@') ? tag : `@${tag}`)),
                plan: t.projectName,
                file,
                line: spec.line,
                location: `${file}:${spec.line}`,
            });
        }
    }
    for (const child of suite.suites || []) {
        // A file's top-level suite is titled with the file name - leave it out of the describe path.
        walk(child, child.title === suite.file || /\.spec\.ts$/.test(child.title) ? describe : [...describe, child.title]);
    }
}

for (const fileSuite of list.suites || []) walk(fileSuite, []);

catalog.sort((a, b) => a.plan.localeCompare(b.plan) || a.file.localeCompare(b.file) || a.line - b.line || a.title.localeCompare(b.title));

fs.writeFileSync(outFile, JSON.stringify(catalog, null, 2) + '\n');
const plans = [...new Set(catalog.map((t) => t.plan))];
console.log(`Catalogued ${catalog.length} test(s) across ${plans.join(', ')}.`);
