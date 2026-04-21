"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Note } from "@/types";
import { computeLayout } from "@/utils/graph";
import { snippet } from "@/utils/text";

type Vec = { x: number; y: number };

const COLOR_MAP: Record<string, string> = {
  cyan: "#ff6a1a",
  violet: "#b33410",
  magenta: "#e2232a",
  amber: "#ff9f43",
  lime: "#c1500f",
  default: "#ff8a3d",
};

export default function GraphView({ notes }: { notes: Note[] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 600 });
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      setSize({ w: Math.max(600, rect.width), h: Math.max(420, rect.height) });
    });
    ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => computeLayout(notes, size.w, size.h), [notes, size.w, size.h]);

  const [positions, setPositions] = useState<Map<string, Vec>>(new Map());
  useEffect(() => {
    const next = new Map<string, Vec>();
    for (const n of layout.nodes) next.set(n.id, { x: n.x, y: n.y });
    setPositions(next);
  }, [layout]);

  // pan + zoom
  const [pan, setPan] = useState<Vec>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const panStart = useRef<{ pan: Vec; origin: Vec } | null>(null);
  const draggingNode = useRef<string | null>(null);
  const lastPointer = useRef<Vec>({ x: 0, y: 0 });

  const toWorld = useCallback(
    (sx: number, sy: number): Vec => {
      return { x: (sx - pan.x) / zoom, y: (sy - pan.y) / zoom };
    },
    [pan, zoom],
  );

  const onMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as SVGElement;
    const nodeId = target.getAttribute("data-node-id");
    if (nodeId) {
      draggingNode.current = nodeId;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      setSelected(nodeId);
      return;
    }
    panStart.current = { pan, origin: { x: e.clientX, y: e.clientY } };
  };

  const onMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draggingNode.current) {
      const id = draggingNode.current;
      const dx = (e.clientX - lastPointer.current.x) / zoom;
      const dy = (e.clientY - lastPointer.current.y) / zoom;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      setPositions((prev) => {
        const next = new Map(prev);
        const p = next.get(id);
        if (p) next.set(id, { x: p.x + dx, y: p.y + dy });
        return next;
      });
      return;
    }
    if (panStart.current) {
      const dx = e.clientX - panStart.current.origin.x;
      const dy = e.clientY - panStart.current.origin.y;
      setPan({ x: panStart.current.pan.x + dx, y: panStart.current.pan.y + dy });
    }
  };

  const stopInteractions = () => {
    draggingNode.current = null;
    panStart.current = null;
  };

  const onWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.0015;
    const next = clamp(zoom * (1 + delta), 0.4, 2.4);
    // zoom around mouse
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const worldX = (mx - pan.x) / zoom;
    const worldY = (my - pan.y) / zoom;
    setPan({ x: mx - worldX * next, y: my - worldY * next });
    setZoom(next);
  };

  const resetView = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  const fitToView = () => {
    if (layout.nodes.length === 0) return;
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const n of layout.nodes) {
      const p = positions.get(n.id) ?? { x: n.x, y: n.y };
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    const pad = 60;
    const bbW = maxX - minX + pad * 2;
    const bbH = maxY - minY + pad * 2;
    const z = clamp(Math.min(size.w / bbW, size.h / bbH), 0.4, 2.4);
    setZoom(z);
    setPan({
      x: size.w / 2 - ((minX + maxX) / 2) * z,
      y: size.h / 2 - ((minY + maxY) / 2) * z,
    });
  };

  const noteById = useMemo(() => new Map(notes.map((n) => [n.id, n])), [notes]);
  const selectedNote = selected ? noteById.get(selected) : null;
  const hoveredNote = hovered ? noteById.get(hovered) : null;
  const focusId = hovered ?? selected ?? null;

  const neighbors = useMemo(() => {
    if (!focusId) return null;
    const set = new Set<string>();
    for (const e of layout.edges) {
      if (e.source === focusId) set.add(e.target);
      if (e.target === focusId) set.add(e.source);
    }
    return set;
  }, [focusId, layout.edges]);

  const degree = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of layout.nodes) m.set(n.id, 0);
    for (const e of layout.edges) {
      if (e.weight > 0.8) {
        m.set(e.source, (m.get(e.source) ?? 0) + 1);
        m.set(e.target, (m.get(e.target) ?? 0) + 1);
      }
    }
    return m;
  }, [layout.nodes, layout.edges]);

  return (
    <div className="relative h-[76vh] overflow-hidden rounded-2xl border border-border bg-bg-soft/60">
      <div ref={wrapperRef} className="absolute inset-0">
        <svg
          width="100%"
          height="100%"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={stopInteractions}
          onMouseLeave={stopInteractions}
          onWheel={onWheel}
          onClick={(e) => {
            if ((e.target as SVGElement).tagName === "svg") setSelected(null);
          }}
          className="cursor-grab active:cursor-grabbing select-none"
          style={{ background: "radial-gradient(800px 400px at 50% 50%, rgba(255,138,61,0.1), transparent 60%)" }}
        >
          <defs>
            <radialGradient id="node-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>

          <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
            {/* edges */}
            <g>
              {layout.edges.map((e, i) => {
                const s = positions.get(e.source);
                const t = positions.get(e.target);
                if (!s || !t) return null;
                const isStrong = e.weight >= 0.8;
                const focused = focusId && (e.source === focusId || e.target === focusId);
                const dim = focusId && !focused;
                const baseOpacity = isStrong ? 0.55 : 0.25;
                const stroke = isStrong ? "rgba(60,26,10,0.55)" : "rgba(60,26,10,0.35)";
                const mx = (s.x + t.x) / 2;
                const my = (s.y + t.y) / 2 - Math.min(40, Math.abs(s.x - t.x) * 0.08);
                return (
                  <path
                    key={i}
                    d={`M ${s.x} ${s.y} Q ${mx} ${my} ${t.x} ${t.y}`}
                    stroke={focused ? "#ff8a3d" : stroke}
                    strokeOpacity={focused ? 0.85 : dim ? 0.08 : baseOpacity}
                    strokeWidth={focused ? 1.6 : isStrong ? 1.1 : 0.8}
                    fill="none"
                    strokeDasharray={isStrong ? undefined : "3 4"}
                  />
                );
              })}
            </g>

            {/* nodes */}
            <g>
              {layout.nodes.map((n) => {
                const p = positions.get(n.id) ?? { x: n.x, y: n.y };
                const fill = n.color ? COLOR_MAP[n.color] : COLOR_MAP.default;
                const d = degree.get(n.id) ?? 0;
                const baseR = 6 + Math.min(14, d * 2);
                const isFocus = focusId === n.id;
                const isNeighbor = neighbors?.has(n.id);
                const isSelected = selected === n.id;
                const dim = focusId && !isFocus && !isNeighbor;
                const rCircle = isFocus ? baseR + 3 : baseR;
                const opacity = dim ? 0.25 : 1;

                return (
                  <g
                    key={n.id}
                    transform={`translate(${p.x} ${p.y})`}
                    onMouseEnter={() => setHovered(n.id)}
                    onMouseLeave={() => setHovered((cur) => (cur === n.id ? null : cur))}
                    style={{ opacity }}
                  >
                    {/* glow */}
                    <circle r={rCircle + 10} fill={fill} opacity={0.14} pointerEvents="none" />
                    {/* body (interactive) */}
                    <circle
                      data-node-id={n.id}
                      r={rCircle}
                      fill={fill}
                      fillOpacity={0.22}
                      stroke={fill}
                      strokeWidth={isFocus ? 2 : 1.3}
                      className="cursor-pointer transition-[r]"
                    />
                    <circle
                      r={Math.min(3.5, rCircle / 3)}
                      fill={fill}
                      pointerEvents="none"
                      opacity={0.95}
                    />
                    {isSelected && (
                      <circle
                        r={rCircle + 6}
                        fill="none"
                        stroke={fill}
                        strokeOpacity={0.55}
                        strokeDasharray="3 3"
                        pointerEvents="none"
                      >
                        <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="1.4s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <text
                      x={0}
                      y={rCircle + 14}
                      textAnchor="middle"
                      fontSize={11 + (isFocus ? 1 : 0)}
                      fill="rgba(42,21,10,0.85)"
                      pointerEvents="none"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      {truncate(n.label, 28)}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
      </div>

      {/* controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
        <div className="glass pointer-events-auto flex items-center gap-2 px-3 py-2 text-[11px] text-ink-dim">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan" /> drag to move · scroll to zoom
          </span>
        </div>
        <div className="pointer-events-auto flex items-center gap-1">
          <button onClick={() => setZoom((z) => clamp(z * 1.2, 0.4, 2.4))} className="btn-ghost text-xs px-2 py-1">
            +
          </button>
          <button onClick={() => setZoom((z) => clamp(z / 1.2, 0.4, 2.4))} className="btn-ghost text-xs px-2 py-1">
            −
          </button>
          <button onClick={fitToView} className="btn-ghost text-xs px-2 py-1">
            Fit
          </button>
          <button onClick={resetView} className="btn-ghost text-xs px-2 py-1">
            Reset
          </button>
        </div>
      </div>

      {/* hover tooltip */}
      {hoveredNote && (
        <div
          className="pointer-events-none absolute bottom-3 left-3 max-w-sm rounded-xl border border-border bg-panel-strong p-3 text-sm shadow-2xl backdrop-blur"
          key={hoveredNote.id}
        >
          <div className="font-medium">{hoveredNote.title}</div>
          <div className="mt-1 line-clamp-3 text-xs text-ink-dim">{snippet(hoveredNote.content, 120)}</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {hoveredNote.tags.slice(0, 4).map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* details card */}
      {selectedNote && !hoveredNote && (
        <div className="glass-strong absolute bottom-3 right-3 w-80 p-4 animate-fade-up">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{selectedNote.title}</div>
              <div className="text-[11px] text-ink-mute">
                {selectedNote.linkedIds.length} linked · {selectedNote.tags.length} tags
              </div>
            </div>
            <button onClick={() => setSelected(null)} className="text-ink-mute hover:text-ink">
              ✕
            </button>
          </div>
          <p className="mt-2 line-clamp-3 text-xs text-ink-dim">{snippet(selectedNote.content, 160)}</p>
          <div className="mt-3 flex gap-2">
            <Link href={`/notes/${selectedNote.id}`} className="btn-primary text-xs">
              Open note →
            </Link>
            <button
              onClick={() => setSelected(null)}
              className="btn-ghost text-xs"
              title="Clear selection"
            >
              Deselect
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}
