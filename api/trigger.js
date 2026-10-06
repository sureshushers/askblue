// Vercel serverless function: triggers a GitHub Actions run of the Playwright
// workflow, gated behind a static username/password so the public dashboard
// can't be used to spam CI runs. Deployed as part of the gh-pages content
// (copied in by the publish-pages job) so it lives at /api/trigger on the
// dashboard's own domain.
//
// Body: { username, password, project?, testFilter?, location?, title? }
//   project    - medical | dental | vision (run only that site)
//   testFilter - a tag, e.g. @Design2027
//   location   - "medical/design2027.spec.ts:118" (one test, as listed in test-catalog.json)
//   title      - exact test title, for tests generated in a loop that share a location
// Nothing set = full regression suite.

const { checkCredentials } = require('./_auth');

const PROJECTS = ['medical', 'dental', 'vision'];
const TAG_PATTERN = /^@[A-Za-z0-9_-]+$/;
const LOCATION_PATTERN = /^(medical|dental|vision)\/[A-Za-z0-9_.-]+\.spec\.ts(:\d+)?$/;
const MAX_TITLE = 200;

/** Escapes a title for Playwright's --grep (a regex). */
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    const { username, password, project, testFilter, location, title } = req.body || {};

    const authResult = checkCredentials(username, password);
    if (!authResult.ok) {
        res.status(authResult.status).json({ error: authResult.error });
        return;
    }

    if (project && !PROJECTS.includes(project)) {
        res.status(400).json({ error: `project must be one of ${PROJECTS.join(', ')}.` });
        return;
    }
    if (testFilter && !TAG_PATTERN.test(testFilter)) {
        res.status(400).json({ error: 'testFilter must look like @SomeTag.' });
        return;
    }
    if (location && !LOCATION_PATTERN.test(location)) {
        res.status(400).json({ error: 'location must look like medical/some.spec.ts:12.' });
        return;
    }
    if (title && (typeof title !== 'string' || title.length > MAX_TITLE || /[\r\n`]/.test(title))) {
        res.status(400).json({ error: `title must be a single line of at most ${MAX_TITLE} characters.` });
        return;
    }

    const ghToken = process.env.GITHUB_DISPATCH_TOKEN;
    const repo = process.env.GITHUB_REPO || 'sureshushers/askblue';
    const ref = process.env.GITHUB_DISPATCH_REF || 'master';

    if (!ghToken) {
        res.status(500).json({ error: 'Server is not configured (missing GITHUB_DISPATCH_TOKEN).' });
        return;
    }

    const inputs = {};
    if (testFilter) inputs.test_filter = testFilter;
    if (project) inputs.project = project;
    if (location) inputs.test_location = location;
    if (title) inputs.test_grep = escapeRegex(title);

    try {
        const ghResponse = await fetch(
            `https://api.github.com/repos/${repo}/actions/workflows/playwright.yml/dispatches`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${ghToken}`,
                    Accept: 'application/vnd.github+json',
                    'Content-Type': 'application/json',
                    'X-GitHub-Api-Version': '2022-11-28',
                },
                body: JSON.stringify({ ref, inputs }),
            }
        );

        if (!ghResponse.ok) {
            const detail = await ghResponse.text();
            res.status(502).json({ error: 'GitHub declined the dispatch request.', detail });
            return;
        }

        res.status(200).json({ ok: true, actionsUrl: `https://github.com/${repo}/actions/workflows/playwright.yml` });
    } catch (err) {
        res.status(502).json({ error: 'Failed to reach GitHub.', detail: String(err) });
    }
};
