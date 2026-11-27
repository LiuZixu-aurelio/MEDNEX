import type {
  Concept,
  ConceptType,
  Edge,
  Guideline,
  Organ,
  StageId,
} from "./schema";
import { loadContent } from "./content";

export { ORGAN_LABEL, ORGAN_COLOR, TYPE_LABEL, RELATION_LABEL } from "./labels";

export function getConcepts(): Concept[] {
  return loadContent().concepts;
}

export function getEdges(): Edge[] {
  return loadContent().edges;
}

export function getStages() {
  return loadContent().stages;
}

export function getConcept(id: string): Concept | undefined {
  return getConcepts().find((c) => c.id === id);
}

export function conceptMap(): Map<string, Concept> {
  return new Map(getConcepts().map((c) => [c.id, c]));
}

export function byType(type: ConceptType): Concept[] {
  return getConcepts().filter((c) => c.type === type);
}

export function byOrgan(organ: Organ): Concept[] {
  return getConcepts().filter((c) => c.organs.includes(organ));
}

export function diseasesByOrgan(): Record<Organ, Concept[]> {
  const diseases = byType("disease");
  const result: Record<Organ, Concept[]> = {
    heart: [],
    kidney: [],
    lung: [],
    metabolic: [],
    vascular: [],
    oncology: [],
  };
  for (const d of diseases) {
    for (const o of d.organs) result[o].push(d);
  }
  return result;
}

/** 某节点所有相关边（出边 + 入边），附带方向。 */
export function relationsOf(id: string): Array<{
  edge: Edge;
  direction: "out" | "in";
  other: Concept | undefined;
}> {
  const map = conceptMap();
  const edges = getEdges();
  const result: Array<{
    edge: Edge;
    direction: "out" | "in";
    other: Concept | undefined;
  }> = [];
  for (const e of edges) {
    if (e.from === id) result.push({ edge: e, direction: "out", other: map.get(e.to) });
    else if (e.to === id) result.push({ edge: e, direction: "in", other: map.get(e.from) });
  }
  return result;
}

/**
 * 药物-器官获益矩阵：行=药物，列=器官，取值=该药在其自身获益器官上的最强 treats 证据强度。
 */
export function drugOrganMatrix(): {
  drugs: Concept[];
  organs: Organ[];
  cells: Record<string, Record<Organ, number>>;
} {
  const drugs = byType("drug");
  const map = conceptMap();
  const organs: Organ[] = ["heart", "kidney", "lung", "metabolic", "vascular", "oncology"];
  const cells: Record<string, Record<Organ, number>> = {};

  for (const drug of drugs) {
    cells[drug.id] = { heart: 0, kidney: 0, lung: 0, metabolic: 0, vascular: 0, oncology: 0 };
  }

  for (const e of getEdges()) {
    if (e.relation !== "treats") continue;
    const target = map.get(e.to);
    const drug = map.get(e.from);
    if (!target || !drug) continue;
    const row = cells[e.from];
    if (!row) continue;
    const allowed = new Set(drug.organs);
    for (const o of target.organs) {
      if (!allowed.has(o)) continue;
      row[o] = Math.max(row[o], e.strength);
    }
  }

  return { drugs, organs, cells };
}

/** 在无向图上做 BFS，返回从 start 到 end 的节点路径（含端点）。 */
export function pathBetween(start: string, end: string): Concept[] {
  if (start === end) {
    const c = getConcept(start);
    return c ? [c] : [];
  }
  const map = conceptMap();
  const adj = new Map<string, string[]>();
  for (const id of map.keys()) adj.set(id, []);
  for (const e of getEdges()) {
    adj.get(e.from)?.push(e.to);
    adj.get(e.to)?.push(e.from);
  }

  const prev = new Map<string, string | null>();
  const queue: string[] = [start];
  prev.set(start, null);

  while (queue.length > 0) {
    const cur = queue.shift() as string;
    if (cur === end) break;
    for (const next of adj.get(cur) ?? []) {
      if (!prev.has(next)) {
        prev.set(next, cur);
        queue.push(next);
      }
    }
  }

  if (!prev.has(end)) return [];
  const path: Concept[] = [];
  let node: string | null = end;
  while (node) {
    const c = map.get(node);
    if (c) path.unshift(c);
    node = prev.get(node) ?? null;
  }
  return path;
}

export function countByStage(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of getStages()) counts[String(s.id)] = 0;
  for (const c of getConcepts()) {
    for (const s of c.stages) {
      const key = String(s as StageId);
      counts[key] = (counts[key] ?? 0) + 1;
    }
  }
  return counts;
}

export function getGuidelines() {
  return loadContent().guidelines;
}

export function getExperts() {
  return loadContent().experts;
}

export function getTreatments() {
  return loadContent().treatments;
}

export function treatmentFor(diseaseId: string) {
  return getTreatments().find((t) => t.disease === diseaseId);
}

export function guidelineMap(): Map<string, Guideline> {
  return new Map(getGuidelines().map((g) => [g.id, g]));
}

/** 治疗某疾病的所有药物（treats 边指向该病），按证据强度降序。 */
export function drugsTreating(diseaseId: string): Array<{ drug: Concept; edge: Edge }> {
  const map = conceptMap();
  const result: Array<{ drug: Concept; edge: Edge }> = [];
  for (const e of getEdges()) {
    if (e.relation !== "treats" || e.to !== diseaseId) continue;
    const drug = map.get(e.from);
    if (drug && drug.type === "drug") result.push({ drug, edge: e });
  }
  return result.sort((a, b) => b.edge.strength - a.edge.strength);
}
