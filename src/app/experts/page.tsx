import Link from "next/link";
import { GlossaryText } from "@/components/glossary-text";
import { getExperts } from "@/lib/graph";

export const metadata = {
  title: "国内专家 · MEDNEX",
};

const FIELD_ORDER = ["心血管", "肾脏", "内分泌代谢", "呼吸"];

export default function ExpertsPage() {
  const experts = getExperts();
  const groups = new Map<string, typeof experts>();
  for (const e of experts) {
    const list = groups.get(e.field) ?? [];
    list.push(e);
    groups.set(e.field, list);
  }
  const ordered = [...FIELD_ORDER.filter((f) => groups.has(f)), ...groups.keys()].filter(
    (f, i, arr) => arr.indexOf(f) === i && groups.has(f),
  );

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">国内相关领域专家</h1>
      <p className="lead mb-6 max-w-2xl">
        <GlossaryText text="了解心血管、肾脏、内分泌代谢领域的代表性方向，帮助你按图索骥地延伸学习。" />
      </p>

      <div className="card mb-10" style={{ background: "var(--bg-subtle)", boxShadow: "none" }}>
        <p className="text-sm muted">
          <strong style={{ color: "var(--text)" }}>说明：</strong>
          以下为公开学术信息，仅用于学习导航；职务、头衔与单位请以官方最新信息为准。
          本清单非权威排名，也不代表对本项目内容的背书。
        </p>
      </div>

      <div className="space-y-10">
        {ordered.map((field) => (
          <section key={field}>
            <h2 className="text-lg font-semibold mb-4">
              {field} <span className="text-sm muted">· {groups.get(field)!.length}</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.get(field)!.map((e) => (
                <article key={e.id} className="card">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-base">{e.name}</h3>
                    <span className="tag !py-0.5 shrink-0">{e.field}</span>
                  </div>
                  <p className="text-xs muted mt-1">{e.affiliation}</p>
                  <p className="text-sm mt-2 leading-relaxed">
                    <span className="muted">方向：</span>
                    <GlossaryText text={e.focus} />
                  </p>
                  {e.note ? (
                    <p className="text-sm muted mt-1.5 leading-relaxed">
                      <GlossaryText text={e.note} />
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
