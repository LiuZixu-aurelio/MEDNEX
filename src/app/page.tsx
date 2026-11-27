import Link from "next/link";
import { CklmDiagram } from "@/components/cklm-diagram";
import { GlossaryText } from "@/components/glossary-text";
import { getConcepts, getEdges, getStages, byType } from "@/lib/graph";

const PATH = [
  { id: "L1", name: "认知", desc: "什么是 CKLM，为什么把心、肾、肺、代谢一起讲", href: "/learn" },
  { id: "L2", name: "地图", desc: "里面有哪些病，各自在哪个器官", href: "/map" },
  { id: "L3", name: "机制", desc: "它们怎么互相拖累，走一条因果路径", href: "/graph" },
  { id: "L4", name: "决策", desc: "分期怎么看，治疗的四把共用杠杆", href: "/stages" },
  { id: "L5", name: "综合", desc: "用病例把知识串起来，看干预前后", href: "/learn" },
];

const ENTRIES = [
  { href: "/map", title: "疾病地图", desc: "按器官浏览病种，点开看用什么药、怎么起效" },
  { href: "/graph", title: "因果图谱", desc: "可交互地看见疾病之间的影响路径" },
  { href: "/stages", title: "CKLM 分期", desc: "0–4b 期，每期该做什么" },
  { href: "/drugs", title: "药物-器官矩阵", desc: "一药护多器官的证据强度" },
  { href: "/guidelines", title: "参考指南库", desc: "AHA、KDIGO、ADA 与中国指南" },
  { href: "/experts", title: "国内专家", desc: "心血管 / 肾脏 / 内分泌代谢方向导航" },
];

export default function HomePage() {
  const concepts = getConcepts();
  const edges = getEdges();
  const stages = getStages();
  const diseases = byType("disease");
  const drugs = byType("drug");

  const stats = [
    { label: "疾病 / 机制", value: concepts.length },
    { label: "关系连线", value: edges.length },
    { label: "核心病种", value: diseases.length },
    { label: "治疗类别", value: drugs.length },
    { label: "分期", value: stages.length },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="container pt-24 pb-10 md:pt-32">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="h-display mb-5">
              把心、肾、肺、代谢，
              <br />
              看成一件事
            </h1>
            <p className="lead mb-8">
              <GlossaryText text="代谢是土壤，心、肾、肺是长在同一块土上的三棵树。浇坏了土，它们一起枯。从零开始，用图理解它们如何互相影响、又该如何治疗。" />
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/learn" className="btn-primary">
                开始学习路径
              </Link>
              <Link href="/graph" className="btn-secondary">
                看因果图谱
              </Link>
            </div>
          </div>
          <div className="card">
            <CklmDiagram />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="card !p-4 text-center">
              <div className="text-2xl font-bold tracking-tight">{s.value}</div>
              <div className="text-xs muted mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 学习路径 */}
      <section className="container py-14">
        <h2 className="h-title mb-8">五阶学习路径</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PATH.map((p) => (
            <Link key={p.id} href={p.href} className="card card-hover !p-5 block">
              <div className="text-xs font-bold" style={{ color: "var(--accent)" }}>
                {p.id}
              </div>
              <div className="text-lg font-semibold mt-1 mb-2">{p.name}</div>
              <p className="text-sm muted leading-relaxed">
                <GlossaryText text={p.desc} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 可视化入口 */}
      <section className="container py-10">
        <h2 className="h-title mb-8">可视化地理解</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {ENTRIES.map((e) => (
            <Link key={e.href} href={e.href} className="card card-hover block">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{e.title}</h3>
                <span aria-hidden style={{ color: "var(--accent)" }}>
                  →
                </span>
              </div>
              <p className="text-sm muted mt-2">
                <GlossaryText text={e.desc} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 免责声明 */}
      <section className="container py-10">
        <div className="card" style={{ background: "var(--bg-subtle)", boxShadow: "none" }}>
          <p className="text-sm muted">
            <strong style={{ color: "var(--text)" }}>说明：</strong>
            本站是科普学习产品，不提供诊断或个体化用药建议。所有医学内容仍在临床审核中，
            具体诊疗请咨询专业医生。
          </p>
        </div>
      </section>
    </div>
  );
}
