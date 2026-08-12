// Checks a username/password without triggering anything - used to gate the
// dashboard page itself (login screen shown first, dashboard revealed after).
const { checkCredentials } = require('./_auth');

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    const { username, password } = req.body || {};
    const result = checkCredentials(username, password);

    if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
    }

    res.status(200).json({ ok: true });
};
