import { GlossaryText } from "@/components/glossary-text";
import { OrganMapTabs } from "@/components/map-tabs";
import { diseasesByOrgan, drugsTreating } from "@/lib/graph";

export const metadata = {
  title: "疾病地图 · MEDNEX",
};

export default function MapPage() {
  const grouped = diseasesByOrgan();

  const drugCount: Record<string, number> = {};
  for (const list of Object.values(grouped)) {
    for (const d of list) {
      drugCount[d.id] = drugsTreating(d.id).length;
    }
  }

  return (
    <div className="container pt-24 pb-16">
      <h1 className="h-title mb-3">疾病地图</h1>
      <p className="lead mb-10 max-w-2xl">
        <GlossaryText text="CKLM 里的病按器官归位。点开任意病种，查看它吃什么药、药物怎么起效，以及它如何影响别的器官。" />
      </p>

      <OrganMapTabs grouped={grouped} drugCount={drugCount} />
    </div>
  );
}
