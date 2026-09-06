/**
 * Extract @Name mentions from comment text and resolve them to team members.
 *
 * A mention is `@` followed by a member's full name (Slack-style). Matching is
 * case-insensitive. A negative lookbehind rejects `@` inside emails/identifiers
 * (`admin@example.com`), and a trailing word boundary rejects partial matches
 * (`@Ali` never half-matches `@Alice`). Longer names win over prefixes.
 */
export function extractMentions<T extends { id: string; name: string }>(
  text: string,
  members: T[],
): T[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const seen = new Set<string>();
  const out: T[] = [];
  const candidates = [...members].sort((a, b) => b.name.length - a.name.length);
  for (const m of candidates) {
    const key = m.name.toLowerCase();
    if (seen.has(key)) continue;
    if (new RegExp(`(?<![\\w.])@${escapeRegExp(key)}(?!\\w)`, "i").test(lower)) {
      seen.add(key);
      out.push(m);
    }
  }
  return out;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}