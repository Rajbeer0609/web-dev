export function extractTags(text: string): string[] {
  const matches = text.match(/(^|\s)(#[a-z0-9][a-z0-9-_]{0,30})/gi);
  if (!matches) return [];
  const set = new Set<string>();
  for (const m of matches) set.add(m.trim().toLowerCase());
  return Array.from(set);
}

// [[Other note title]] → capture the inner text
export function extractInternalLinkTitles(text: string): string[] {
  const matches = text.match(/\[\[([^\]]+)\]\]/g);
  if (!matches) return [];
  return matches.map((m) => m.slice(2, -2).trim());
}

const STOP = new Set([
  "the", "a", "an", "and", "or", "but", "so", "of", "to", "in", "on", "at",
  "for", "with", "is", "are", "was", "were", "be", "been", "being", "am",
  "this", "that", "these", "those", "it", "its", "as", "by", "from", "we",
  "i", "you", "he", "she", "they", "them", "my", "our", "your", "their",
  "not", "no", "do", "does", "did", "have", "has", "had", "will", "would",
  "can", "could", "should", "may", "might", "just", "also", "than", "then",
  "about", "into", "over", "under", "up", "down", "out", "if", "else",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s#-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function wordSet(text: string): Set<string> {
  return new Set(tokenize(text));
}

// Jaccard similarity in [0,1]
export function similarity(a: string, b: string): number {
  const A = wordSet(a);
  const B = wordSet(b);
  if (!A.size && !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  const union = A.size + B.size - inter;
  return union === 0 ? 0 : inter / union;
}

export function snippet(text: string, max = 140): string {
  const stripped = text.replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\s+/g, " ").trim();
  if (stripped.length <= max) return stripped;
  return stripped.slice(0, max - 1) + "…";
}

export function highlightMatches(text: string, query: string): Array<{ t: string; hit: boolean }> {
  if (!query.trim()) return [{ t: text, hit: false }];
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [{ t: text, hit: false }];
  const re = new RegExp(`(${terms.map(escape).join("|")})`, "gi");
  const parts = text.split(re);
  return parts.map((p) => ({ t: p, hit: terms.includes(p.toLowerCase()) }));
}

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
