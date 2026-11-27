import Link from "next/link";
import { notFound } from "next/navigation";
import { GlossaryText } from "@/components/glossary-text";
import { getConcepts, getEdges, getGuidelines } from "@/lib/graph";
import { TYPE_LABEL } from "@/lib/labels";

export function generateStaticParams() {
  return getGuidelines().map((g) => ({ id: g.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const g = getGuidelines().find((x) => x.id === id);
  return { title: g ? `${g.name} · MEDNEX` : "指南 · MEDNEX" };
}

function conceptHref(id: string, type: string): string {
  return type === "disease" ? `/map/${id}` : `/graph?focus=${id}`;
}

export default async function GuidelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const guideline = getGuidelines().find((g) => g.id === id);
  if (!guideline) notFound();

  const conceptMap = new Map(getConcepts().map((c) => [c.id, c]));
  const relatedConcepts = getConcepts().filter((c) => c.sources.includes(id));
  const relatedEdges = getEdges().filter((e) => e.evidence === id);

  return (
    <div className="container pt-24 pb-16">
      <Link href="/guidelines" className="text-sm" style={{ color: "var(--accent)" }}>
        ← 返回指南库
      </Link>

      <header className="mt-5 mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {guideline.region ? <span className="tag">{guideline.region}</span> : null}
          <span className="tag">{guideline.year}</span>
          <span className="tag">覆盖：{guideline.scope}</span>
        </div>
        <h1 className="h-title mb-2">{guideline.name}</h1>
        <p className="text-sm muted">{guideline.org}</p>
        <p className="lead mt-4 max-w-3xl">
          <GlossaryText text={guideline.summary} />
        </p>
        {guideline.url ? (
          <a
            href={guideline.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary mt-5 !h-9 !px-4 !text-sm"
          >
            访问官方来源 ↗
          </a>
        ) : null}
      </header>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <section className="card">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-semibold">引用该指南的概念</h2>
            <span className="text-xs muted">{relatedConcepts.length}</span>
          </div>
          {relatedConcepts.length > 0 ? (
            <ul className="space-y-2">
              {relatedConcepts.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link href={conceptHref(c.id, c.type)} className="hover:underline" style={{ color: "var(--accent)" }}>
                    {c.name}
                  </Link>
                  <span className="tag !py-0.5 shrink-0">{TYPE_LABEL[c.type]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm muted">暂无概念直接引用该指南。</p>
          )}
        </section>

        <section className="card">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-semibold">相关证据（药物 → 靶点）</h2>
            <span className="text-xs muted">{relatedEdges.length}</span>
          </div>
          {relatedEdges.length > 0 ? (
            <ul className="space-y-2">
              {relatedEdges.map((e, i) => {
                const from = conceptMap.get(e.from);
                const to = conceptMap.get(e.to);
                if (!from || !to) return null;
                return (
                  <li key={i} className="text-sm">
                    <Link href={`/graph?focus=${from.id}`} className="hover:underline" style={{ color: "var(--accent)" }}>
                      {from.name}
                    </Link>
                    <span className="muted"> → </span>
                    <Link href={conceptHref(to.id, to.type)} className="hover:underline">
                      {to.name}
                    </Link>
                    {e.note ? <span className="muted">（{e.note}）</span> : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm muted">暂无关联的证据条目。</p>
          )}
        </section>
      </div>

      <p className="text-xs muted mt-8">
        注：指南会持续更新，以上为学习导航用途，具体内容与版本请以官方发布为准。
      </p>
    </div>
  );
}
