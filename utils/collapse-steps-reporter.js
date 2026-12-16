// @ts-check
// Makes the "Test Steps" section of the HTML report start collapsed (it can still be opened). Playwright has no option for
// this, so a small script is appended to the generated report. List this reporter AFTER 'html', which writes the file first.
const fs = require('fs');
const path = require('path');

const MARKER = '<!-- collapse-test-steps -->';
const SCRIPT = `${MARKER}
<script>
(() => {
    const seen = new WeakSet(); // collapse each section once, so opening it by hand sticks
    new MutationObserver(() => {
        document.querySelectorAll('.chip-header.expanded-true[title="Test Steps"]').forEach(header => {
            if (!seen.has(header)) { seen.add(header); header.click(); }
        });
    }).observe(document.documentElement, { childList: true, subtree: true });
})();
</script>
`;

class CollapseStepsReporter {
    onBegin(config) {
        const folder = process.env.PLAYWRIGHT_HTML_OUTPUT_DIR || process.env.PLAYWRIGHT_HTML_REPORT || 'playwright-report';
        this.report = path.resolve(config.configFile ? path.dirname(config.configFile) : process.cwd(), folder, 'index.html');
        this.startedAt = Date.now();
    }

    onEnd() {
        // Only the report this run wrote: an older one (e.g. after --list) is left alone.
        if (!fs.existsSync(this.report) || fs.statSync(this.report).mtimeMs < this.startedAt - 1000) return;
        if (!fs.readFileSync(this.report, 'utf8').includes(MARKER)) fs.appendFileSync(this.report, SCRIPT);
    }

    printsToStdio() { return false; }
}

module.exports = CollapseStepsReporter;
