import Link from "next/link";
import { getConcepts } from "@/lib/graph";
import { TYPE_LABEL, ORGAN_LABEL, ORGAN_COLOR } from "@/lib/labels";
import { GLOSSARY_TERMS } from "@/lib/glossary-terms";
import type { ConceptType } from "@/lib/schema";
import type { CSSProperties } from "react";

export const metadata = {
  title: "术语表 · MEDNEX",
};

const ORDER: ConceptType[] = ["disease", "mechanism", "drug", "marker", "symptom", "test", "stage"];

export default function GlossaryPage() {
  const concepts = getConcepts();
  const groups = ORDER.map((type) => ({
    type,
    items: concepts.filter((c) => c.type === type),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">术语表</h1>
      <p className="lead mb-6 max-w-2xl">
        每个术语都配一句「人话版」解释。专业细节可前往因果图谱查看它的位置与关系。
      </p>

      <div className="flex flex-wrap gap-3 mb-10">
        <Link href="/guidelines" className="btn-secondary !h-9 !px-4 !text-sm">
          参考指南库
        </Link>
        <Link href="/experts" className="btn-secondary !h-9 !px-4 !text-sm">
          国内专家
        </Link>
      </div>

      {/* 基础术语（正文内可悬浮解释/跳转） */}
      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-4">
          基础术语 <span className="text-sm muted">· {GLOSSARY_TERMS.length}</span>
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {GLOSSARY_TERMS.map((t) => (
            <div key={t.id} id={t.id} className="card !p-4 scroll-mt-24">
              <h3 className="font-semibold text-base">{t.term}</h3>
              <p className="text-sm muted mt-1.5 leading-relaxed">{t.short}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-10">
        {groups.map((g) => (
          <section key={g.type}>
            <h2 className="text-lg font-semibold mb-4">
              {TYPE_LABEL[g.type]} <span className="text-sm muted">· {g.items.length}</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {g.items.map((c) => (
                <div key={c.id} className="card !p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-base">{c.name}</h3>
                    {c.abbr ? <span className="text-xs muted shrink-0">{c.abbr}</span> : null}
                  </div>
                  <p className="text-sm muted mt-1.5 leading-relaxed">{c.plain}</p>
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {c.organs.map((o) => (
                      <span key={o} className="organ-chip">
                        <span
                          className="organ-dot"
                          style={{ "--organ": ORGAN_COLOR[o] } as CSSProperties}
                        />
                        {ORGAN_LABEL[o]}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
