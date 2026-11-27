import { GlossaryText } from "@/components/glossary-text";
import { GraphExplorer } from "@/features/graph/graph-explorer";
import { getConcepts, getEdges } from "@/lib/graph";

export const metadata = {
  title: "因果图谱 · MEDNEX",
};

export default function GraphPage() {
  const concepts = getConcepts();
  const edges = getEdges();

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">因果图谱</h1>
      <p className="lead mb-8 max-w-2xl">
        <GlossaryText text="每一个点是一个概念，每一条线是一种影响。悬停看关系，点击看详情，试着从「肥胖」走到「心力衰竭」。" />
      </p>
      <GraphExplorer concepts={concepts} edges={edges} />
    </div>
  );
}
