import type { GraphEdge, GraphNode, Note } from "@/types";

// Deterministic force-free layout: anchor high-degree nodes near center,
// arrange others in concentric rings — stable and looks intentional.
export function computeLayout(notes: Note[], width: number, height: number): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  if (notes.length === 0) return { nodes: [], edges: [] };

  const byId = new Map(notes.map((n) => [n.id, n]));
  const degrees = new Map<string, number>();
  for (const n of notes) degrees.set(n.id, n.linkedIds.filter((id) => byId.has(id)).length);

  const sorted = [...notes].sort((a, b) => (degrees.get(b.id) ?? 0) - (degrees.get(a.id) ?? 0));

  const cx = width / 2;
  const cy = height / 2;
  const nodes: GraphNode[] = [];

  const placed = new Map<string, GraphNode>();
  const ringBuckets: string[][] = [[], [], []]; // hub, mid, edge

  sorted.forEach((n, i) => {
    const d = degrees.get(n.id) ?? 0;
    if (i === 0 || d >= 3) ringBuckets[0].push(n.id);
    else if (d >= 1) ringBuckets[1].push(n.id);
    else ringBuckets[2].push(n.id);
  });

  const radii = [Math.min(width, height) * 0.12, Math.min(width, height) * 0.3, Math.min(width, height) * 0.42];

  ringBuckets.forEach((bucket, ringIdx) => {
    const r = radii[ringIdx];
    const offset = ringIdx * 0.7;
    bucket.forEach((id, i) => {
      const note = byId.get(id)!;
      const angle = (i / Math.max(bucket.length, 1)) * Math.PI * 2 + offset;
      const x = ringIdx === 0 && bucket.length === 1 ? cx : cx + r * Math.cos(angle);
      const y = ringIdx === 0 && bucket.length === 1 ? cy : cy + r * Math.sin(angle);
      const node: GraphNode = {
        id: note.id,
        label: note.title,
        tags: note.tags,
        color: note.color,
        x,
        y,
      };
      nodes.push(node);
      placed.set(note.id, node);
    });
  });

  const edgeSet = new Set<string>();
  const edges: GraphEdge[] = [];
  for (const n of notes) {
    for (const target of n.linkedIds) {
      if (!byId.has(target)) continue;
      const key = n.id < target ? `${n.id}|${target}` : `${target}|${n.id}`;
      if (edgeSet.has(key)) continue;
      edgeSet.add(key);
      edges.push({ source: n.id, target, weight: 1 });
    }
  }

  // co-tag weak edges (shared tag, no explicit link) — lighter weight
  const tagIndex = new Map<string, string[]>();
  for (const n of notes) {
    for (const t of n.tags) {
      const arr = tagIndex.get(t) ?? [];
      arr.push(n.id);
      tagIndex.set(t, arr);
    }
  }
  for (const ids of tagIndex.values()) {
    if (ids.length < 2 || ids.length > 4) continue; // avoid clutter
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = ids[i];
        const b = ids[j];
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        if (edgeSet.has(key)) continue;
        edgeSet.add(key);
        edges.push({ source: a, target: b, weight: 0.35 });
      }
    }
  }

  return { nodes, edges };
}
