"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { Concept, Edge } from "@/lib/schema";
import {
  ORGAN_LABEL,
  ORGAN_COLOR,
  TYPE_LABEL,
  RELATION_LABEL,
} from "@/lib/labels";

const W = 1000;
const H = 720;

const CLUSTERS: Record<string, { cx: number; cy: number }> = {
  disease: { cx: 500, cy: 145 },
  mechanism: { cx: 500, cy: 370 },
  drug: { cx: 235, cy: 560 },
  marker: { cx: 765, cy: 560 },
  symptom: { cx: 820, cy: 175 },
  test: { cx: 180, cy: 175 },
  stage: { cx: 500, cy: 655 },
};

// 节点尺寸在渲染处统一按屏幕像素计算，保证所有形状一致。

type Pos = { x: number; y: number };

function computeLayout(concepts: Concept[]): Record<string, Pos> {
  const groups = new Map<string, Concept[]>();
  for (const c of concepts) {
    const list = groups.get(c.type) ?? [];
    list.push(c);
    groups.set(c.type, list);
  }

  const pos: Record<string, Pos> = {};
  for (const [type, list] of groups) {
    const cluster = CLUSTERS[type] ?? { cx: W / 2, cy: H / 2 };
    const radius = Math.max(0, Math.min(130, list.length * 11));
    if (list.length === 1) {
      pos[list[0].id] = { x: cluster.cx, y: cluster.cy };
      continue;
    }
    list.forEach((c, i) => {
      const angle = (i / list.length) * Math.PI * 2 - Math.PI / 2;
      pos[c.id] = {
        x: cluster.cx + Math.cos(angle) * radius,
        y: cluster.cy + Math.sin(angle) * radius,
      };
    });
  }
  return pos;
}

function NodeShape({
  type,
  x,
  y,
  r,
  color,
  active,
}: {
  type: string;
  x: number;
  y: number;
  r: number;
  color: string;
  active: boolean;
}) {
  const fillOpacity = active ? 0.9 : 0.14;
  const common = { fill: color, fillOpacity, stroke: color, strokeWidth: active ? 2.5 : 1.8 };
  if (type === "mechanism") {
    const pts = `${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`;
    return <polygon points={pts} {...common} />;
  }
  if (type === "drug") {
    return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={7} {...common} />;
  }
  if (type === "marker") {
    const pts = [
      [x + r, y],
      [x + r / 2, y + r * 0.87],
      [x - r / 2, y + r * 0.87],
      [x - r, y],
      [x - r / 2, y - r * 0.87],
      [x + r / 2, y - r * 0.87],
    ]
      .map((p) => p.join(","))
      .join(" ");
    return <polygon points={pts} {...common} />;
  }
  if (type === "symptom") {
    const pts = `${x},${y - r} ${x + r},${y + r} ${x - r},${y + r}`;
    return <polygon points={pts} {...common} />;
  }
  return <circle cx={x} cy={y} r={r} {...common} />;
}

export function GraphExplorer({
  concepts,
  edges,
}: {
  concepts: Concept[];
  edges: Edge[];
}) {
  const [selected, setSelected] = useState<string | undefined>(undefined);
  const [hovered, setHovered] = useState<string | undefined>(undefined);

  // ── 图谱缩放 / 平移（带边界） ──────────────────────────────
  const containerRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef({
    active: false,
    captured: false,
    startX: 0,
    startY: 0,
    ox: 0,
    oy: 0,
    scale: 1,
  });
  const suppressClick = useRef(false);

  const minScale = fitScale;
  const maxScale = Math.max(3, fitScale * 4);

  const clampView = useCallback((x: number, y: number, scale: number) => {
    const el = containerRef.current;
    if (!el) return { x, y, scale };
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    const sw = W * scale;
    const sh = H * scale;
    const nx = sw <= cw ? (cw - sw) / 2 : Math.min(0, Math.max(cw - sw, x));
    const ny = sh <= ch ? (ch - sh) / 2 : Math.min(0, Math.max(ch - sh, y));
    return { x: nx, y: ny, scale };
  }, []);

  const fitToContainer = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    if (!cw || !ch) return;
    const s = Math.min(cw / W, ch / H);
    setFitScale(s);
    setView({ scale: s, x: (cw - W * s) / 2, y: (ch - H * s) / 2 });
  }, []);

  useEffect(() => {
    fitToContainer();
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => fitToContainer());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitToContainer]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      setView((prev) => {
        const nextScale = Math.min(maxScale, Math.max(minScale, prev.scale * factor));
        const k = nextScale / prev.scale;
        return clampView(px - k * (px - prev.x), py - k * (py - prev.y), nextScale);
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [clampView, minScale, maxScale]);

  const zoomBy = (factor: number) => {
    const el = containerRef.current;
    if (!el) return;
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    setView((prev) => {
      const nextScale = Math.min(maxScale, Math.max(minScale, prev.scale * factor));
      const k = nextScale / prev.scale;
      return clampView(cx - k * (cx - prev.x), cy - k * (cy - prev.y), nextScale);
    });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = {
      active: true,
      captured: false,
      startX: e.clientX,
      startY: e.clientY,
      ox: view.x,
      oy: view.y,
      scale: view.scale,
    };
    suppressClick.current = false;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.captured && Math.abs(dx) + Math.abs(dy) > 4) {
      d.captured = true;
      suppressClick.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.captured) {
      setView(clampView(d.ox + dx, d.oy + dy, d.scale));
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current.active = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const byId = useMemo(() => new Map(concepts.map((c) => [c.id, c])), [concepts]);
  const layout = useMemo(() => computeLayout(concepts), [concepts]);

  useEffect(() => {
    const focus = new URLSearchParams(window.location.search).get("focus");
    if (focus && byId.has(focus)) setSelected(focus);
  }, [byId]);

  const active = hovered ?? selected;
  const neighbors = useMemo(() => {
    if (!active) return new Set<string>();
    const set = new Set<string>();
    for (const e of edges) {
      if (e.from === active) set.add(e.to);
      if (e.to === active) set.add(e.from);
    }
    return set;
  }, [active, edges]);

  const detail = selected ? byId.get(selected) : undefined;
  const detailRelations = useMemo(() => {
    if (!selected) return [];
    return edges
      .filter((e) => e.from === selected || e.to === selected)
      .map((e) => {
        const out = e.from === selected;
        const other = byId.get(out ? e.to : e.from);
        return { edge: e, out, other };
      })
      .filter((r) => r.other);
  }, [selected, edges, byId]);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      {/* 左侧：图谱 */}
      <div className="card !p-3 relative">
        <div className="flex items-center justify-between px-2 pt-1 pb-2">
          <span className="text-xs muted">悬停看关系 · 点击看详情</span>
          {selected ? (
            <button
              type="button"
              onClick={() => setSelected(undefined)}
              className="text-xs font-medium"
              style={{ color: "var(--accent)" }}
            >
              重置
            </button>
          ) : null}
        </div>
        <div
          ref={containerRef}
          className="relative w-full select-none overflow-hidden rounded-lg"
          style={{
            height: "min(70vh, 640px)",
            minHeight: 420,
            touchAction: "none",
            overscrollBehavior: "contain",
            cursor: dragging ? "grabbing" : "grab",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div
            style={{
              width: W,
              height: H,
              transformOrigin: "0 0",
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            }}
          >
            <svg
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="CKLM 因果关系图谱"
            >
            {/* 边 */}
            {edges.map((e, i) => {
              const a = layout[e.from];
              const b = layout[e.to];
              if (!a || !b) return null;
              const isActive = !!active && (e.from === active || e.to === active);
              const opacity = !active ? 0.28 : isActive ? 0.95 : 0.05;
              return (
                <line
                  key={`e-${i}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isActive ? "var(--accent)" : "var(--text-tertiary)"}
                  strokeWidth={isActive ? 2.5 : 1}
                  strokeOpacity={opacity}
                />
              );
            })}

            {/* 节点 */}
            {concepts.map((c) => {
              const p = layout[c.id];
              if (!p) return null;
              // 所有节点统一大小：屏幕直径 18px（比之前小约 25%）
              const r = 9 / view.scale;
              const hitR = 11 / view.scale;
              const naturalFont = 10 * view.scale;
              const fontSize = Math.min(12, Math.max(8, naturalFont)) / view.scale;
              const labelGap = 11 / view.scale;
              const color = ORGAN_COLOR[c.organs[0] ?? "metabolic"];
              const dim = !!active && c.id !== active && !neighbors.has(c.id);
              const isActive = c.id === active;
              return (
                <g
                  key={c.id}
                  opacity={dim ? 0.22 : 1}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHovered(c.id)}
                  onMouseLeave={() => setHovered(undefined)}
                  onClick={() => {
                    if (suppressClick.current) {
                      suppressClick.current = false;
                      return;
                    }
                    setSelected(c.id);
                  }}
                >
                  <circle cx={p.x} cy={p.y} r={hitR} fill="transparent" pointerEvents="all" />
                  <NodeShape
                    type={c.type}
                    x={p.x}
                    y={p.y}
                    r={r}
                    color={color}
                    active={isActive || selected === c.id}
                  />
                  <text
                    x={p.x}
                    y={p.y + r + labelGap}
                    textAnchor="middle"
                    fontSize={fontSize}
                    fill={dim ? "var(--text-tertiary)" : "var(--text)"}
                    style={{ pointerEvents: "none", fontWeight: isActive ? 700 : 500 }}
                  >
                    {c.name}
                  </text>
                </g>
              );
            })}
            </svg>
          </div>

          {/* 缩放 / 平移控件 */}
          <div className="absolute right-3 top-3 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => zoomBy(1.2)}
              className="h-8 w-8 rounded-md bg-white/90 text-lg leading-none shadow-sm hover:bg-muted"
              aria-label="放大"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.2)}
              className="h-8 w-8 rounded-md bg-white/90 text-lg leading-none shadow-sm hover:bg-muted"
              aria-label="缩小"
            >
              −
            </button>
            <button
              type="button"
              onClick={fitToContainer}
              className="h-8 rounded-md bg-white/90 px-2 text-xs shadow-sm hover:bg-muted"
              aria-label="适应画布"
            >
              适应
            </button>
          </div>

          <div className="pointer-events-none absolute bottom-2 left-3 rounded bg-white/80 px-2 py-0.5 text-[11px] text-secondary">
            {Math.round(view.scale * 100)}% · 滚轮缩放 / 拖拽平移
          </div>
        </div>

        {/* 图例 */}
        <div
          className="flex flex-wrap items-center gap-x-4 gap-y-2 px-2 py-3 text-xs muted border-t"
          style={{ borderColor: "var(--separator)" }}
        >
          {(Object.keys(ORGAN_LABEL) as Array<keyof typeof ORGAN_LABEL>).map((o) => (
            <span key={o} className="organ-chip">
              <span className="organ-dot" style={{ "--organ": ORGAN_COLOR[o] } as CSSProperties} />
              {ORGAN_LABEL[o]}
            </span>
          ))}
          <span className="hidden sm:inline">形状：圆=疾病 · 菱形=机制 · 方块=药物 · 六边形=指标</span>
        </div>
      </div>

      {/* 右侧：详情面板 */}
      <aside className="card !p-5 h-fit lg:sticky lg:top-20">
        {detail ? (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="tag">{TYPE_LABEL[detail.type]}</span>
              {detail.abbr ? <span className="text-xs muted">{detail.abbr}</span> : null}
            </div>
            <h3 className="text-lg font-semibold mt-1">{detail.name}</h3>

            <div className="flex flex-wrap gap-2 mt-3">
              {detail.organs.map((o) => (
                <span key={o} className="organ-chip">
                  <span className="organ-dot" style={{ "--organ": ORGAN_COLOR[o] } as CSSProperties} />
                  {ORGAN_LABEL[o]}
                </span>
              ))}
              {detail.stages.map((s) => (
                <span key={String(s)} className="tag !py-0.5">
                  {s} 期
                </span>
              ))}
            </div>

            <p className="text-sm mt-4 leading-relaxed">{detail.plain}</p>

            <div className="mt-5">
              <div className="text-xs font-semibold muted mb-2">关系（{detailRelations.length}）</div>
              <ul className="space-y-2">
                {detailRelations.map((r, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="text-xs muted shrink-0 mt-0.5">
                      {r.out ? RELATION_LABEL[r.edge.relation] : "被" + RELATION_LABEL[r.edge.relation]}
                    </span>
                    <button
                      type="button"
                      className="text-left hover:underline"
                      style={{ color: "var(--accent)" }}
                      onClick={() => setSelected(r.other?.id)}
                    >
                      {r.other?.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-sm muted">
            点击左侧任意节点查看它的定义与关系。
            <div className="mt-3 text-xs">
              提示：从「肥胖」出发，可以一路看到它如何经由「胰岛素抵抗」影响「高血压」与「慢性肾脏病」。
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
