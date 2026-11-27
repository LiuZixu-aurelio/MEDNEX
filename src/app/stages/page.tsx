import { GlossaryText } from "@/components/glossary-text";
import { getStages } from "@/lib/graph";

export const metadata = {
  title: "CKLM 分期 · MEDNEX",
};

export default function StagesPage() {
  const stages = getStages();

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">CKLM 分期阶梯</h1>
      <p className="lead mb-10 max-w-2xl">
        从 0 期到 4b 期，风险逐级累积。每一期都告诉你：它是什么、典型人群、现在能做什么。
        <span className="block text-sm mt-2">
          注：本分期仅用于科普学习，不能替代医生评估。
        </span>
      </p>

      <ol className="space-y-4">
        {stages.map((s) => (
          <li key={String(s.id)} className="card !p-0 overflow-hidden">
            <div className="flex flex-col sm:flex-row">
              <div
                className="flex sm:flex-col items-center justify-center gap-2 sm:w-28 py-4 sm:py-6 shrink-0"
                style={{ background: "var(--bg-subtle)" }}
              >
                <span className="text-2xl font-bold tracking-tight">{s.id}</span>
                <span className="text-xs muted">期</span>
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <h2 className="text-lg font-semibold mb-2">{s.name}</h2>
                <p className="text-sm mb-2 leading-relaxed">
                  <GlossaryText text={s.definition} />
                </p>
                <p className="text-sm muted mb-4">
                  <span className="font-medium" style={{ color: "var(--text)" }}>
                    典型人群：
                  </span>{" "}
                  <GlossaryText text={s.population} />
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-semibold muted mb-1.5">现在能做什么</div>
                    <ul className="space-y-1.5">
                      {s.actions.map((a, j) => (
                        <li key={j} className="text-sm flex gap-2">
                          <span aria-hidden style={{ color: "var(--accent)" }}>
                            ·
                          </span>
                          <span>
                            <GlossaryText text={a} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {s.redFlags && s.redFlags.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold mb-1.5" style={{ color: "var(--danger)" }}>
                        需要就医的信号
                      </div>
                      <ul className="space-y-1.5">
                        {s.redFlags.map((r, j) => (
                          <li key={j} className="text-sm flex gap-2">
                            <span aria-hidden style={{ color: "var(--danger)" }}>
                              !
                            </span>
                            <span>
                              <GlossaryText text={r} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
