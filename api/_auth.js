// Shared helper for /api/*. Files prefixed with "_" aren't exposed as routes by Vercel.
const crypto = require('crypto');

function safeEqual(a, b) {
    const bufA = Buffer.from(String(a));
    const bufB = Buffer.from(String(b));
    if (bufA.length !== bufB.length) {
        // Still run a comparison of equal-length buffers so the timing
        // doesn't leak the correct length either.
        crypto.timingSafeEqual(bufA, bufA);
        return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
}

function checkCredentials(username, password) {
    if (!process.env.DASHBOARD_USERNAME || !process.env.DASHBOARD_PASSWORD) {
        return { ok: false, status: 500, error: 'Server is not configured (missing DASHBOARD_USERNAME/DASHBOARD_PASSWORD).' };
    }
    if (
        !username ||
        !password ||
        !safeEqual(username, process.env.DASHBOARD_USERNAME) ||
        !safeEqual(password, process.env.DASHBOARD_PASSWORD)
    ) {
        return { ok: false, status: 401, error: 'Invalid username or password.' };
    }
    return { ok: true };
}

module.exports = { safeEqual, checkCredentials };
