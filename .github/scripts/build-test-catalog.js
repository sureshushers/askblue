#!/usr/bin/env node
const fs = require('fs');

const [, , listFile, outFile] = process.argv;

const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const catalog = [];

function walk(suite, describe) {
    for (const spec of suite.specs || []) {
        const file = spec.file.replace(/^tests\//, '');
        for (const t of spec.tests) {
            // A tool's desktop and phone projects are listed together, told apart by device.
            const phone = /^baseline-\w+-phone$/.test(t.projectName);
            catalog.push({
                title: spec.title,
                describe: [...(phone ? ['Phone'] : []), ...describe].join(' › '),
                tags: (spec.tags || []).map((tag) => (tag.startsWith('@') ? tag : `@${tag}`)),
                plan: t.projectName.replace(/-phone$/, ''),
                project: t.projectName,
                device: t.projectName.startsWith('baseline-') ? (phone ? 'phone' : 'desktop') : undefined,
                file,
                line: spec.line,
                location: `${file}:${spec.line}`,
            });
        }
    }
    for (const child of suite.suites || []) {
        walk(child, child.title === suite.file || /\.spec\.ts$/.test(child.title) ? describe : [...describe, child.title]);
    }
}

for (const fileSuite of list.suites || []) walk(fileSuite, []);

catalog.sort((a, b) => a.plan.localeCompare(b.plan) || a.file.localeCompare(b.file) || a.line - b.line || a.title.localeCompare(b.title));

fs.writeFileSync(outFile, JSON.stringify(catalog, null, 2) + '\n');
const plans = [...new Set(catalog.map((t) => t.plan))];
console.log(`Catalogued ${catalog.length} test(s) across ${plans.join(', ')}.`);
