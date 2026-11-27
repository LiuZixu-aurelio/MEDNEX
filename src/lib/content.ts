import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load as parseYaml } from "js-yaml";
import {
  type Concept,
  type DiseaseTreatment,
  type Edge,
  type Expert,
  type Guideline,
  type Stage,
  validateExpert,
  validateGraph,
  validateGuideline,
  validateTreatment,
} from "./schema";

const CONTENT_DIR = join(process.cwd(), "content", "ckm");

function readYaml<T>(file: string): T {
  const raw = readFileSync(join(CONTENT_DIR, file), "utf8");
  return parseYaml(raw) as T;
}

export type CkmContent = {
  concepts: Concept[];
  edges: Edge[];
  stages: Stage[];
  guidelines: Guideline[];
  experts: Expert[];
  treatments: DiseaseTreatment[];
};

let cache: CkmContent | null = null;

/**
 * 构建期/请求期加载并校验内容。校验失败直接抛错，阻断渲染，
 * 避免错误内容上线（见 docs/ARCHITECTURE.md §5 内容管线）。
 */
export function loadContent(): CkmContent {
  if (cache) return cache;

  const concepts = readYaml<Concept[]>("concepts.yaml");
  const edges = readYaml<Edge[]>("edges.yaml");
  const stages = readYaml<Stage[]>("stages.yaml");
  const guidelines = readYaml<Guideline[]>("guidelines.yaml");
  const experts = readYaml<Expert[]>("experts.yaml");
  const treatments = readYaml<DiseaseTreatment[]>("treatments.yaml");

  const conceptIds = new Set(concepts.map((c) => c.id));
  const issues = [
    ...validateGraph(concepts, edges, stages),
    ...guidelines.flatMap((g, i) => validateGuideline(g, i)),
    ...experts.flatMap((e, i) => validateExpert(e, i)),
    ...treatments.flatMap((t, i) => validateTreatment(t, i, conceptIds)),
  ];

  if (issues.length > 0) {
    const detail = issues
      .map((i) => `- [${i.scope} ${i.id}] ${i.field}: ${i.message}`)
      .join("\n");
    throw new Error(`内容校验失败（content/ckm）：\n${detail}`);
  }

  cache = { concepts, edges, stages, guidelines, experts, treatments };
  return cache;
}
