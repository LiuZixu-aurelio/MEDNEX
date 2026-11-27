import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import {
  byType,
  drugsTreating,
  drugOrganMatrix,
  getConcept,
  getGuidelines,
  relationsOf,
  treatmentFor,
} from "@/lib/graph";
import { ORGAN_LABEL, ORGAN_COLOR, TYPE_LABEL } from "@/lib/labels";
import { GlossaryText } from "@/components/glossary-text";
import { DiseaseMap } from "@/components/disease-map";
import type { Concept, StageId } from "@/lib/schema";

export function generateStaticParams() {
  return byType("disease").map((d) => ({ id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const concept = getConcept(id);
  return { title: concept ? `${concept.name} · MEDNEX` : "病种 · MEDNEX" };
}

function Strength({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`证据强度 ${n} 级`}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          style={{
            width: 14,
            height: 6,
            borderRadius: 3,
            background: i <= n ? "var(--accent)" : "var(--separator)",
          }}
        />
      ))}
    </span>
  );
}

function OrganChips({ concept }: { concept: Concept }) {
  return (
    <div className="flex flex-wrap gap-2">
      {concept.organs.map((o) => (
        <span key={o} className="organ-chip">
          <span
            className="organ-dot"
            style={{ "--organ": ORGAN_COLOR[o] } as CSSProperties}
          />
          {ORGAN_LABEL[o]}
        </span>
      ))}
      {concept.stages.map((s) => (
        <span key={String(s)} className="tag !py-0.5">
          {s as StageId} 期
        </span>
      ))}
    </div>
  );
}

export default async function DiseasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const concept = getConcept(id);
  if (!concept || concept.type !== "disease") notFound();

  const treatments = drugsTreating(id);
  const plan = treatmentFor(id);
  const matrix = drugOrganMatrix();
  const treatedIds = new Set(treatments.map((t) => t.drug.id));
  const matrixDrugs = matrix.drugs.filter((d) => treatedIds.has(d.id));

  const symptoms = plan?.symptoms ?? [];
  const classDrugs = treatments.map((t) => t.drug);
  const matchesClass = (text: string, drug: Concept) =>
    (drug.abbr ? text.includes(drug.abbr) : false) ||
    text.includes(drug.name) ||
    (drug.members ?? []).some((m) => text.includes(m));
  const usedForClass = (drug: Concept) =>
    symptoms.filter((s) => s.drugs.some((d) => matchesClass(d, drug)));
  const residualSymptoms = symptoms
    .map((s) => ({
      symptom: s.symptom,
      drugs: s.drugs.filter((d) => !classDrugs.some((c) => matchesClass(d, c))),
      note: s.note,
    }))
    .filter((s) => s.drugs.length > 0);
  const rels = relationsOf(id).filter((r) => r.other);
  const influencedBy = rels.filter(
    (r) => r.direction === "in" && (r.edge.relation === "causes" || r.edge.relation === "worsens"),
  );
  const influences = rels.filter(
    (r) => r.direction === "out" && (r.edge.relation === "causes" || r.edge.relation === "worsens"),
  );
  const markers = rels.filter((r) => r.direction === "in" && r.edge.relation === "marker_of");

  const guidelineMap = new Map(getGuidelines().map((g) => [g.id, g]));
  const sourceIds = Array.from(
    new Set([
      ...concept.sources,
      ...treatments.map((t) => t.edge.evidence).filter((x): x is string => !!x),
    ]),
  );
  const sources = sourceIds
    .map((sid) => guidelineMap.get(sid) ?? { id: sid, name: sid, org: "", year: 0, scope: "", summary: "" })
    .filter((g) => g.name);

  return (
    <div className="container pt-24 pb-16">
      <Link href="/map" className="text-sm" style={{ color: "var(--accent)" }}>
        ← 返回疾病地图
      </Link>

      {/* 头部 */}
      <header className="mt-5 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="tag">{TYPE_LABEL[concept.type]}</span>
          {concept.abbr ? <span className="text-xs muted">{concept.abbr}</span> : null}
        </div>
        <h1 className="h-title mb-3">{concept.name}</h1>
        <OrganChips concept={concept} />
      </header>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6">
          {/* 三层文字 */}
          <section className="card">
            <h2 className="text-lg font-semibold mb-3">这是什么</h2>
            <p className="text-sm leading-relaxed mb-4">
              <GlossaryText text={concept.plain} />
            </p>
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold muted mb-1">进阶</div>
                <p className="text-sm leading-relaxed">
                  <GlossaryText text={concept.advanced} />
                </p>
              </div>
              {concept.pro ? (
                <div>
                  <div className="text-xs font-semibold muted mb-1">专业</div>
                  <p className="text-sm leading-relaxed">
                    <GlossaryText text={concept.pro} />
                  </p>
                </div>
              ) : null}
            </div>
          </section>

          {/* 疾病地图：根源 → 本病 → 影响 */}
          <DiseaseMap
            disease={concept}
            upstream={influencedBy.map((r) => ({ edge: r.edge, other: r.other! }))}
            downstream={influences.map((r) => ({ edge: r.edge, other: r.other! }))}
          />

          {/* 治疗：用药与对症（合并） */}
          <section className="card">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-lg font-semibold">治疗：用什么药、怎么起效</h2>
              <span className="text-xs muted">{treatments.length} 类</span>
            </div>

            {/* 按药物类别 */}
            <h3 className="text-sm font-semibold mb-2">按药物类别</h3>
            {treatments.length > 0 ? (
              <ul className="space-y-3">
                {treatments.map(({ drug, edge }) => (
                  <li key={drug.id} className="border rounded-xl p-4" style={{ borderColor: "var(--separator)" }}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <Link href={`/graph?focus=${drug.id}`} className="font-semibold hover:underline">
                          {drug.name}
                        </Link>
                        {drug.abbr ? (
                          <span className="text-xs muted">
                            <GlossaryText text={drug.abbr} />
                          </span>
                        ) : null}
                      </div>
                      <Strength n={edge.strength} />
                    </div>
                    <p className="text-sm mt-2 leading-relaxed">
                      <span className="text-xs font-semibold muted mr-1">原理：</span>
                      <GlossaryText text={drug.plain} />
                    </p>
                    {edge.note ? (
                      <p className="text-sm muted mt-1 leading-relaxed">
                        <GlossaryText text={edge.note} />
                      </p>
                    ) : null}
                    {drug.members && drug.members.length > 0 ? (
                      <div className="mt-3">
                        <div className="text-xs muted mb-1">具体药物与区别</div>
                        <ul className="space-y-1">
                          {drug.members.map((m) => (
                            <li key={m} className="text-sm flex gap-2 items-baseline">
                              <span className="tag !py-0.5 shrink-0">{m}</span>
                              {drug.memberNotes?.[m] ? (
                                <span className="muted">{drug.memberNotes[m]}</span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {usedForClass(drug).length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="text-xs muted">常用于：</span>
                        {usedForClass(drug).map((s, i) => (
                          <span key={i} className="tag !py-0.5">
                            {s.symptom}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {edge.evidence ? (
                      <p className="text-xs mt-2" style={{ color: "var(--text-tertiary)" }}>
                        证据：{guidelineMap.get(edge.evidence)?.name ?? edge.evidence}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm muted">
                本图谱暂未收录针对该病的特定药物。治疗可能以生活方式、机制管理与相关指南为准，
                具体请咨询医生。
              </p>
            )}

            {/* 该病用药的器官矩阵 */}
            {matrixDrugs.length > 0 ? (
              <div className="mt-6 pt-5" style={{ borderTop: "1px solid var(--separator)" }}>
                <h3 className="text-sm font-semibold mb-2">药物矩阵：这些药护哪些器官</h3>
                <div className="overflow-x-auto">
                  <table className="matrix-table w-full" style={{ minWidth: 460 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left" }}>药物</th>
                        {matrix.organs.map((o) => (
                          <th
                            key={o}
                            style={{
                              color: concept.organs.includes(o)
                                ? ORGAN_COLOR[o]
                                : "var(--text-tertiary)",
                              fontWeight: concept.organs.includes(o) ? 700 : 500,
                            }}
                          >
                            {ORGAN_LABEL[o]}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {matrixDrugs.map((d) => (
                        <tr key={d.id}>
                          <td style={{ textAlign: "left" }}>
                            <Link href={`/graph?focus=${d.id}`} className="hover:underline">
                              {d.name}
                            </Link>
                          </td>
                          {matrix.organs.map((o) => {
                            const v = matrix.cells[d.id]?.[o] ?? 0;
                            return (
                              <td key={o} style={{ textAlign: "center" }}>
                                {v > 0 ? (
                                  <span
                                    style={{
                                      display: "inline-block",
                                      minWidth: 22,
                                      padding: "1px 7px",
                                      borderRadius: 6,
                                      fontSize: 12,
                                      background: `color-mix(in srgb, ${ORGAN_COLOR[o]} ${v * 28}%, transparent)`,
                                    }}
                                  >
                                    {v}
                                  </span>
                                ) : (
                                  <span className="muted">·</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs muted mt-1">
                  数字为该药对相应器官的最强证据强度（1–3）；高亮列为当前病所在器官。
                </p>
              </div>
            ) : null}

            {/* 其他对症用药（未归入上述类别） */}
            {residualSymptoms.length > 0 ? (
              <div className="mt-6 pt-5" style={{ borderTop: "1px solid var(--separator)" }}>
                <h3 className="text-sm font-semibold mb-3">其他对症用药（未归入上述类别）</h3>
                <ul className="space-y-3">
                  {residualSymptoms.map((s, i) => (
                    <li key={i} className="border rounded-xl p-3" style={{ borderColor: "var(--separator)" }}>
                      <div className="text-sm font-medium">{s.symptom}</div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {s.drugs.map((d) => (
                          <span key={d} className="tag !py-0.5">
                            {d}
                          </span>
                        ))}
                      </div>
                      {s.note ? <p className="text-xs muted mt-1.5">{s.note}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <p className="text-xs muted mt-4">
              说明：此处仅呈现药物类别、常见药名与作用方向，不涉及具体剂量与处方。
            </p>
          </section>

          {/* 非药物管理 */}
          {plan?.nonDrug && plan.nonDrug.length > 0 ? (
            <section className="card">
              <h2 className="text-lg font-semibold mb-3">非药物管理（不用药怎么办）</h2>
              <ul className="space-y-2">
                {plan.nonDrug.map((item, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span aria-hidden style={{ color: "var(--success)" }}>
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* 影响关系已并入上方疾病地图 */}
        </div>

        {/* 侧栏 */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          {markers.length > 0 ? (
            <div className="card">
              <h3 className="text-sm font-semibold mb-2">相关指标</h3>
              <ul className="space-y-1.5">
                {markers.map((r, i) => (
                  <li key={i} className="text-sm">
                    <Link href={`/graph?focus=${r.other!.id}`} className="hover:underline">
                      {r.other!.name}
                    </Link>
                    {r.other!.abbr ? <span className="text-xs muted">（{r.other!.abbr}）</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {concept.redFlags && concept.redFlags.length > 0 ? (
            <div className="card" style={{ borderColor: "color-mix(in srgb, var(--danger) 30%, var(--separator))" }}>
              <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--danger)" }}>
                需要就医的信号
              </h3>
              <ul className="space-y-1.5">
                {concept.redFlags.map((r, i) => (
                  <li key={i} className="text-sm">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="card">
            <h3 className="text-sm font-semibold mb-2">来源与指南</h3>
            <ul className="space-y-2">
              {sources.map((g) => (
                <li key={g.id} className="text-sm">
                  <Link href={`/guidelines/${g.id}`} className="font-medium hover:underline">
                    {g.name}
                  </Link>
                  {g.org ? (
                    <div className="text-xs muted">
                      {g.org}
                      {g.year ? ` · ${g.year}` : ""}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            <Link href="/guidelines" className="inline-block text-xs mt-3" style={{ color: "var(--accent)" }}>
              查看全部指南 →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
