import Link from "next/link";
import { GlossaryText } from "@/components/glossary-text";
import { CklmDiagram } from "@/components/cklm-diagram";
import { LearnLessons } from "@/components/learn-lessons";

export const metadata = {
  title: "学习路径 · MEDNEX",
};

export default function LearnPage() {
  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">五阶学习路径</h1>
      <p className="lead mb-10 max-w-2xl">
        <GlossaryText text="从零开始，按顺序走完五阶，你就能把「体检指标 → 疾病 → 机制 → 治疗」串成一条线。点开任意一张卡片，会展开更详细的讲解。" />
      </p>

      <div className="card mb-10 mx-auto" style={{ maxWidth: 820 }}>
        <CklmDiagram />
        <p className="text-xs muted mt-3 text-center">
          四个器官由「共同土壤」驱动，并通过血管、炎症、激素互相加重（虚线流动表示相互影响）。
        </p>
      </div>

      <LearnLessons />
    </div>
  );
}
