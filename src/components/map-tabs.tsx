"use client";

import Link from "next/link";
import { useState } from "react";
import { GlossaryText } from "@/components/glossary-text";
import { ORGAN_COLOR, ORGAN_LABEL } from "@/lib/labels";
import type { Concept, Organ, StageId } from "@/lib/schema";

function stageLabel(s: StageId): string {
  return `${s} 期`;
}

export function OrganMapTabs({
  grouped,
  drugCount,
}: {
  grouped: Record<Organ, Concept[]>;
  drugCount: Record<string, number>;
}) {
  const ORGAN_ORDER: Organ[] = ["heart", "kidney", "lung", "metabolic", "vascular", "oncology"];
  const [activeOrgan, setActiveOrgan] = useState<Organ>(ORGAN_ORDER[0]);

  const list = grouped[activeOrgan] ?? [];

  return (
    <div className="space-y-0">
      {/* 器官 Tab 栏 */}
      <div className="flex flex-wrap gap-1 mb-8 rounded-xl bg-white p-1 shadow-sm">
        {ORGAN_ORDER.map((organ) => {
          const items = grouped[organ];
          if (items.length === 0) return null;
          return (
            <button
              key={organ}
              type="button"
              onClick={() => setActiveOrgan(organ)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                activeOrgan === organ
                  ? "bg-black text-white font-semibold shadow-sm"
                  : "bg-transparent text-secondary hover:bg-muted hover:text-secondary"
              }`}
            >
              <span
                className="organ-dot !mr-1.5"
                style={{ "--organ": ORGAN_COLOR[organ] } as React.CSSProperties}
              />
              {ORGAN_LABEL[organ]}
              <span className="text-xs ml-1.5 opacity-80">{items.length}</span>
            </button>
          );
        })}
      </div>

      <section className={`organ-${activeOrgan}`}>
        <div className="flex items-center gap-2 mb-4">
          <span className="organ-dot" />
          <h2 className="text-xl font-semibold">{ORGAN_LABEL[activeOrgan]}</h2>
          <span className="text-sm muted">{list.length} 个病种</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((d) => {
            const count = drugCount[d.id] ?? 0;
            return (
              <Link
                key={d.id}
                href={`/map/${d.id}`}
                className="card card-hover block !p-5"
                style={{ borderTop: `3px solid ${ORGAN_COLOR[activeOrgan]}` }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold">{d.name}</h3>
                  {d.abbr ? (
                    <span className="text-xs muted shrink-0">{d.abbr}</span>
                  ) : null}
                </div>
                <p className="text-sm muted mt-2 leading-relaxed">
                  <GlossaryText text={d.plain} />
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {d.stages.map((s) => (
                    <span key={String(s)} className="tag !py-0.5">
                      {stageLabel(s)}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-3 text-xs">
                  <span className="muted">
                    {count > 0 ? `治疗药物 ${count} 类` : "以生活方式与机制管理为主"}
                  </span>
                  <span style={{ color: "var(--accent)" }}>查看详情 →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
