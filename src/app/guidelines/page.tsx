import Link from "next/link";
import { GlossaryText } from "@/components/glossary-text";
import { getGuidelines } from "@/lib/graph";

export const metadata = {
  title: "参考指南 · MEDNEX",
};

const REGION_ORDER = ["中国", "国际", "其他"];

export default function GuidelinesPage() {
  const guidelines = getGuidelines();
  const groups = new Map<string, typeof guidelines>();
  for (const g of guidelines) {
    const key = g.region ?? "其他";
    const list = groups.get(key) ?? [];
    list.push(g);
    groups.set(key, list);
  }
  const ordered = [...REGION_ORDER.filter((r) => groups.has(r)), ...groups.keys()].filter(
    (r, i, arr) => arr.indexOf(r) === i && groups.has(r),
  );

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">参考指南库</h1>
      <p className="lead mb-10 max-w-2xl">
        <GlossaryText text="本项目的分期、治疗与指标口径参考以下指南。指南会更新，具体诊疗请以最新官方版本与医生判断为准。" />
      </p>

      <div className="space-y-10">
        {ordered.map((region) => (
          <section key={region}>
            <h2 className="text-lg font-semibold mb-4">
              {region} <span className="text-sm muted">· {groups.get(region)!.length}</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {groups.get(region)!.map((g) => (
                <div key={g.id} className="card card-hover block">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold leading-snug">{g.name}</h3>
                    <span className="tag shrink-0">{g.year}</span>
                  </div>
                  <p className="text-xs muted mt-1">{g.org}</p>
                  <div className="mt-3">
                    <span className="tag !py-0.5">覆盖：{g.scope}</span>
                  </div>
                  <p className="text-sm muted mt-2 leading-relaxed">
                    <GlossaryText text={g.summary} />
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-xs">
                    {g.url ? (
                      <a
                        href={g.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                        style={{ color: "var(--accent)" }}
                      >
                        官方原文 ↗
                      </a>
                    ) : null}
                    <Link
                      href={`/guidelines/${g.id}`}
                      className="hover:underline"
                      style={{ color: "var(--text-tertiary)" }}
                    >
                      站内详情 →
                    </Link>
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
