const ORGANS = [
  { key: "heart", cx: 80, label: "心脏", sub: "心衰 · 冠心病", color: "var(--organ-heart)" },
  { key: "kidney", cx: 227, label: "肾脏", sub: "CKD · 蛋白尿", color: "var(--organ-kidney)" },
  { key: "lung", cx: 373, label: "肺", sub: "OSA · COPD", color: "var(--organ-lung)" },
  { key: "metabolic", cx: 520, label: "代谢", sub: "肥胖 · 糖尿病", color: "var(--organ-metabolic)" },
];

const CY = 96;
const R = 44;

export function CklmDiagram() {
  return (
    <svg
      viewBox="0 0 600 400"
      role="img"
      aria-label="心、肾、肺、代谢由共同土壤驱动并互相加重"
      className="w-full h-auto"
    >
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--text-tertiary)" />
        </marker>
      </defs>

      {ORGANS.slice(0, -1).map((o, i) => {
        const next = ORGANS[i + 1];
        return (
          <line
            key={`link-${o.key}`}
            x1={o.cx + R}
            y1={CY}
            x2={next.cx - R}
            y2={CY}
            stroke="var(--separator)"
            strokeWidth={2}
            strokeDasharray="4 5"
            className="cklm-link"
          />
        );
      })}

      {ORGANS.map((o, i) => (
        <g key={o.key}>
          <circle cx={o.cx} cy={CY} r={R} fill="#fff" stroke={o.color} strokeWidth={2.5} />
          <circle cx={o.cx} cy={CY} r={R} fill={o.color} opacity={0.08} className="cklm-halo" style={{ animationDelay: `${i * 0.3}s` }} />
          <text x={o.cx} y={CY - 4} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text)">
            {o.label}
          </text>
          <text x={o.cx} y={CY + 16} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {o.sub}
          </text>
          <line
            x1={o.cx}
            y1={CY + R + 2}
            x2={o.cx}
            y2={292}
            stroke={o.color}
            strokeWidth={2}
            markerEnd="url(#arrow)"
            opacity={0.55}
            className="cklm-arrow"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        </g>
      ))}

      <rect x={40} y={300} width={520} height={70} rx={18} fill="var(--bg-subtle)" stroke="var(--separator)" />
      <text x={300} y={328} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text)">
        共同土壤（上游驱动）
      </text>
      <text x={300} y={350} textAnchor="middle" fontSize="12" fill="var(--text-secondary)">
        内脏脂肪 · 胰岛素抵抗 · 慢性炎症 · 低氧 · RAAS 激活
      </text>

      {/* 放在最上层，避免被圆覆盖 */}
      <text x={300} y={30} textAnchor="middle" fontSize="12" fill="var(--text-tertiary)">
        四器官互相加重
      </text>
    </svg>
  );
}
