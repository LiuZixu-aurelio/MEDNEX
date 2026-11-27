import Link from "next/link";
import type { Concept, Edge } from "@/lib/schema";
import { ORGAN_COLOR } from "@/lib/labels";

export type DiseaseMapRel = { edge: Edge; other: Concept };

function relLabel(relation: string) {
  if (relation === "causes") return "导致";
  if (relation === "worsens") return "加重";
  return relation;
}

function NodeList({ items, empty }: { items: DiseaseMapRel[]; empty: string }) {
  if (items.length === 0) {
    return <p className="text-sm muted">{empty}</p>;
  }
  return (
    <ul className="space-y-1.5">
      {items.map((r, i) => (
        <li key={`${r.other.id}-${i}`} className="text-sm leading-snug">
          <Link href={`/graph?focus=${r.other.id}`} className="font-medium hover:underline">
            {r.other.name}
          </Link>
          <span className="text-xs muted"> · {relLabel(r.edge.relation)}</span>
        </li>
      ))}
    </ul>
  );
}

export function DiseaseMap({
  disease,
  upstream,
  downstream,
}: {
  disease: Concept;
  upstream: DiseaseMapRel[];
  downstream: DiseaseMapRel[];
}) {
  const color = disease.organs[0] ? ORGAN_COLOR[disease.organs[0]] : "var(--separator)";

  return (
    <section className="card">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="text-lg font-semibold">疾病地图</h2>
        <span className="text-xs muted">根源 → 本病 → 影响</span>
      </div>
      <p className="text-xs muted mb-4">从上游根源到下游影响，理清这条因果链。</p>

      <div className="flex flex-col md:flex-row md:items-stretch gap-3">
        <div className="flex-1 rounded-xl p-3" style={{ background: "var(--bg-subtle)" }}>
          <div className="text-xs font-semibold mb-2" style={{ color: "var(--success)" }}>
            根源 / 上游
          </div>
          <NodeList items={upstream} empty="暂无上游记录" />
        </div>

        <div
          className="hidden md:flex items-center justify-center px-1 text-xl"
          style={{ color: "var(--text-tertiary)" }}
          aria-hidden
        >
          →
        </div>

        <div className="flex-[1.2]">
          <div
            className="rounded-xl p-4 text-center"
            style={{ border: `2px solid ${color}`, background: "#fff" }}
          >
            <div className="text-xs muted mb-1">本病</div>
            <div className="font-semibold">{disease.name}</div>
            {disease.abbr ? <div className="text-xs muted">{disease.abbr}</div> : null}
          </div>
        </div>

        <div
          className="hidden md:flex items-center justify-center px-1 text-xl"
          style={{ color: "var(--text-tertiary)" }}
          aria-hidden
        >
          →
        </div>

        <div className="flex-1 rounded-xl p-3" style={{ background: "var(--bg-subtle)" }}>
          <div className="text-xs font-semibold mb-2" style={{ color: "var(--danger)" }}>
            影响 / 下游
          </div>
          <NodeList items={downstream} empty="暂无下游记录" />
        </div>
      </div>
    </section>
  );
}
