// Vercel serverless function: triggers a GitHub Actions run of the Playwright
// workflow, gated behind a static username/password so the public dashboard
// can't be used to spam CI runs. Deployed as part of the gh-pages content
// (copied in by the publish-pages job) so it lives at /api/trigger on the
// dashboard's own domain.

const { checkCredentials } = require('./_auth');

const TAG_PATTERN = /^@[A-Za-z0-9_-]+$/;

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    const { username, password, testFilter } = req.body || {};

    const authResult = checkCredentials(username, password);
    if (!authResult.ok) {
        res.status(authResult.status).json({ error: authResult.error });
        return;
    }

    if (testFilter && !TAG_PATTERN.test(testFilter)) {
        res.status(400).json({ error: 'testFilter must look like @SomeTag.' });
        return;
    }

    const ghToken = process.env.GITHUB_DISPATCH_TOKEN;
    const repo = process.env.GITHUB_REPO || 'sureshushers/askblue';
    const ref = process.env.GITHUB_DISPATCH_REF || 'master';

    if (!ghToken) {
        res.status(500).json({ error: 'Server is not configured (missing GITHUB_DISPATCH_TOKEN).' });
        return;
    }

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
                body: JSON.stringify({
                    ref,
                    inputs: testFilter ? { test_filter: testFilter } : {},
                }),
            }
        );

        if (!ghResponse.ok) {
            const detail = await ghResponse.text();
            res.status(502).json({ error: 'GitHub declined the dispatch request.', detail });
            return;
        }

        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(502).json({ error: 'Failed to reach GitHub.', detail: String(err) });
    }
};
