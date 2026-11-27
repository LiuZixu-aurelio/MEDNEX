import { drugOrganMatrix } from "@/lib/graph";
import { ORGAN_LABEL, ORGAN_COLOR } from "@/lib/labels";
import { GlossaryText } from "@/components/glossary-text";

export const metadata = {
  title: "药物-器官矩阵 · MEDNEX",
};

function cellStyle(color: string, strength: number) {
  if (strength === 0) return { background: "transparent", border: "1px dashed var(--separator)" };
  return {
    background: `color-mix(in srgb, ${color} ${strength * 26}%, #fff)`,
    border: `1px solid ${color}`,
  };
}

export default function DrugsPage() {
  const { drugs, organs, cells } = drugOrganMatrix();

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">药物-器官获益矩阵</h1>
      <p className="lead mb-8 max-w-2xl">
        为什么心内科的药肾内科也用？因为同一种药可以同时作用于多个器官。
        颜色越深，代表证据强度越高。
      </p>

      <div className="card !p-0 overflow-hidden">
        <div className="scroll-x">
          <table className="matrix-table" style={{ minWidth: 640 }}>
            <thead>
              <tr>
                <th style={{ minWidth: 180 }}>药物类别</th>
                {organs.map((o) => (
                  <th key={o} className="text-center">
                    {ORGAN_LABEL[o]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {drugs.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div className="font-medium">{d.name}</div>
                    {d.abbr ? (
                      <div className="text-xs muted">
                        <GlossaryText text={d.abbr} />
                      </div>
                    ) : null}
                  </td>
                  {organs.map((o) => {
                    const strength = cells[d.id]?.[o] ?? 0;
                    return (
                      <td key={o} className="text-center">
                        <span
                          className="matrix-cell"
                          style={cellStyle(ORGAN_COLOR[o], strength)}
                          title={`证据强度 ${strength}/3`}
                        >
                          {strength > 0 ? strength : ""}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-4 px-5 py-4 text-xs muted border-t" style={{ borderColor: "var(--separator)" }}>
          <span>证据强度：</span>
          {[1, 2, 3].map((n) => (
            <span key={n} className="inline-flex items-center gap-1.5">
              <span
                className="matrix-cell !w-4 !h-4 !rounded"
                style={{ background: `color-mix(in srgb, var(--accent) ${n * 26}%, #fff)`, border: "1px solid var(--accent)" }}
              />
              {n}
            </span>
          ))}
          <span className="ml-auto">空 = 无明确获益证据</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {drugs.map((d) => (
          <div key={d.id} className="card !p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold">{d.name}</h3>
              {d.abbr ? (
                <span className="text-xs muted">
                  <GlossaryText text={d.abbr} />
                </span>
              ) : null}
            </div>
            <p className="text-sm muted mt-2 leading-relaxed">
              <GlossaryText text={d.plain} />
            </p>
            {d.members && d.members.length > 0 ? (
              <ul className="mt-2.5 space-y-1">
                {d.members.map((m) => (
                  <li key={m} className="text-sm flex gap-2 items-baseline">
                    <span className="tag !py-0.5 shrink-0">{m}</span>
                    {d.memberNotes?.[m] ? <span className="muted">{d.memberNotes[m]}</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>

      <p className="text-xs muted mt-8">
        说明：矩阵为教学简化，具体用药适应症、剂量与监测请遵循医生与最新指南。
      </p>
    </div>
  );
}
