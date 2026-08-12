/**
 * Builds a regex that matches `text` exactly (anchored, special characters escaped).
 * Used with locator .filter({ hasText }) where plain-string hasText would do a
 * substring match instead of the exact-match the original code relied on.
 */
export function exactTextRegex(text: string): RegExp {
    const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`^${escaped}$`);
}
