/**
 * CKM 内容模型：类型 + 零依赖运行时守卫。
 * 与 content/ckm/*.yaml 一一对应，字段定义见 docs/ARCHITECTURE.md §4。
 *
 * 说明：当前用零依赖守卫，构建期在 lib/content 中调用 validateGraph()，
 * 校验失败即中断构建。若后续改用 zod，需在 docs/DECISIONS.md 补 ADR。
 */

export const ORGANS = ['heart', 'kidney', 'lung', 'metabolic', 'vascular', 'oncology'] as const;
export type Organ = (typeof ORGANS)[number];

export const CONCEPT_TYPES = [
  'disease',
  'mechanism',
  'drug',
  'stage',
  'marker',
  'symptom',
  'test',
] as const;
export type ConceptType = (typeof CONCEPT_TYPES)[number];

export const RELATIONS = [
  'causes',
  'worsens',
  'protects',
  'treats',
  'marker_of',
  'coexists',
] as const;
export type Relation = (typeof RELATIONS)[number];

export const STAGE_IDS = [0, 1, 2, 3, '4a', '4b'] as const;
export type StageId = (typeof STAGE_IDS)[number];

export type Concept = {
  id: string;
  type: ConceptType;
  name: string;
  abbr?: string;
  members?: string[]; // 药物类别下的常见具体药物（如 SGLT2i → 达格列净）
  memberNotes?: Record<string, string>; // 具体药物之间的区别说明（药名 → 一句话）
  actions?: string[]; // 药物的作用机制要点（用于疾病地图展示逻辑）
  plain: string;
  advanced: string;
  pro?: string;
  organs: Organ[];
  stages: StageId[];
  redFlags?: string[];
  sources: string[];
  updatedAt: string;
};

export type Edge = {
  from: string;
  to: string;
  relation: Relation;
  strength: 1 | 2 | 3;
  note?: string;
  evidence?: string;
};

export type Stage = {
  id: StageId;
  name: string;
  definition: string;
  population: string;
  actions: string[];
  redFlags?: string[];
  sources: string[];
};

export type Guideline = {
  id: string;        // 与 Concept.sources 中的标识一致，如 'AHA-2023-CKM-Advisory'
  name: string;
  org: string;       // 发布机构
  year: number;      // 发布/更新年份
  region?: string;   // 分组：国际 / 中国（扩展字段）
  scope: string;     // 覆盖范围
  summary: string;   // 一句话要点
  url?: string;      // 官方链接（可选）
};

export type Expert = {
  id: string;
  name: string;
  field: string;         // 心血管 / 肾脏 / 内分泌代谢
  affiliation: string;   // 单位
  focus: string;         // 主要方向
  note?: string;         // 科普向一句话
};

export type SymptomPlan = {
  symptom: string;
  drugs: string[];
  note?: string;
};

export type DiseaseTreatment = {
  disease: string;          // 病种 id
  nonDrug?: string[];       // 非药物管理
  symptoms?: SymptomPlan[]; // 症状导向用药
};

export type ValidationIssue = {
  scope: 'concept' | 'edge' | 'stage' | 'guideline' | 'expert' | 'treatment';
  id: string;
  field: string;
  message: string;
};

const oneOf = <T>(list: readonly T[], v: unknown): v is T =>
  (list as readonly unknown[]).includes(v);

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0;

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

export function validateConcept(c: unknown, index: number): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const id = `concepts[${index}]`;
  const add = (field: string, message: string) =>
    issues.push({ scope: 'concept', id, field, message });

  if (typeof c !== 'object' || c === null) {
    add('$', '不是对象');
    return issues;
  }
  const o = c as Record<string, unknown>;

  if (!isNonEmptyString(o.id)) add('id', '缺少或为空');
  if (!oneOf(CONCEPT_TYPES, o.type)) add('type', `非法取值，需为 ${CONCEPT_TYPES.join('/')}`);
  if (!isNonEmptyString(o.name)) add('name', '缺少或为空');
  if (!isNonEmptyString(o.plain)) add('plain', '缺少通俗层文案');
  if (!isNonEmptyString(o.advanced)) add('advanced', '缺少进阶层文案');
  if (o.pro !== undefined && !isNonEmptyString(o.pro)) add('pro', '若提供则不能为空');
  if (o.members !== undefined && !isStringArray(o.members)) add('members', '需为字符串数组');
  if (o.actions !== undefined && !isStringArray(o.actions)) add('actions', '需为字符串数组');
  if (o.memberNotes !== undefined) {
    const mn = o.memberNotes;
    const ok =
      typeof mn === 'object' &&
      mn !== null &&
      !Array.isArray(mn) &&
      Object.values(mn as Record<string, unknown>).every((v) => typeof v === 'string');
    if (!ok) add('memberNotes', '需为 药名→说明 的字符串映射');
  }

  if (!Array.isArray(o.organs) || !o.organs.every((x) => oneOf(ORGANS, x))) {
    add('organs', `需为 ${ORGANS.join('/')} 的非空子集`);
  }
  if (!Array.isArray(o.stages) || !o.stages.every((x) => oneOf(STAGE_IDS, x))) {
    add('stages', '含非法分期值');
  }
  if (o.redFlags !== undefined && !isStringArray(o.redFlags)) add('redFlags', '需为字符串数组');
  if (!isStringArray(o.sources) || o.sources.length === 0) add('sources', '至少需要一个来源标识');
  if (!isNonEmptyString(o.updatedAt)) add('updatedAt', '缺少更新日期（ISO 8601）');

  return issues;
}

export function validateEdge(e: unknown, index: number, conceptIds: Set<string>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const id = `edges[${index}]`;
  const add = (field: string, message: string) =>
    issues.push({ scope: 'edge', id, field, message });

  if (typeof e !== 'object' || e === null) {
    add('$', '不是对象');
    return issues;
  }
  const o = e as Record<string, unknown>;

  if (!isNonEmptyString(o.from) || !conceptIds.has(o.from)) add('from', '引用了不存在的节点');
  if (!isNonEmptyString(o.to) || !conceptIds.has(o.to)) add('to', '引用了不存在的节点');
  if (!oneOf(RELATIONS, o.relation)) add('relation', `非法取值，需为 ${RELATIONS.join('/')}`);
  if (o.strength !== 1 && o.strength !== 2 && o.strength !== 3) add('strength', '需为 1/2/3');
  if (o.note !== undefined && typeof o.note !== 'string') add('note', '需为字符串');
  if (o.evidence !== undefined && typeof o.evidence !== 'string') add('evidence', '需为字符串');

  return issues;
}

export function validateStage(s: unknown, index: number): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const id = `stages[${index}]`;
  const add = (field: string, message: string) =>
    issues.push({ scope: 'stage', id, field, message });

  if (typeof s !== 'object' || s === null) {
    add('$', '不是对象');
    return issues;
  }
  const o = s as Record<string, unknown>;

  if (!oneOf(STAGE_IDS, o.id)) add('id', '非法分期值');
  if (!isNonEmptyString(o.name)) add('name', '缺少或为空');
  if (!isNonEmptyString(o.definition)) add('definition', '缺少或为空');
  if (!isNonEmptyString(o.population)) add('population', '缺少或为空');
  if (!isStringArray(o.actions) || o.actions.length === 0) add('actions', '至少需要一条干预');
  if (o.redFlags !== undefined && !isStringArray(o.redFlags)) add('redFlags', '需为字符串数组');
  if (!isStringArray(o.sources) || o.sources.length === 0) add('sources', '至少需要一个来源标识');

  return issues;
}

/** 校验整张图：节点唯一、边引用存在、分期完整。返回全部问题，空数组表示通过。 */
export function validateGraph(
  concepts: unknown[],
  edges: unknown[],
  stages: unknown[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const ids = new Set<string>();
  concepts.forEach((c, i) => {
    issues.push(...validateConcept(c, i));
    const id = (c as { id?: unknown })?.id;
    if (typeof id === 'string') {
      if (ids.has(id)) {
        issues.push({ scope: 'concept', id, field: 'id', message: '节点 id 重复' });
      }
      ids.add(id);
    }
  });

  edges.forEach((e, i) => issues.push(...validateEdge(e, i, ids)));
  stages.forEach((s, i) => issues.push(...validateStage(s, i)));

  return issues;
}

export function validateGuideline(g: unknown, index: number): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const id = `guidelines[${index}]`;
  const add = (field: string, message: string) =>
    issues.push({ scope: "guideline", id, field, message });

  if (typeof g !== "object" || g === null) {
    add("$", "不是对象");
    return issues;
  }
  const o = g as Record<string, unknown>;
  if (!isNonEmptyString(o.id)) add("id", "缺少或为空");
  if (!isNonEmptyString(o.name)) add("name", "缺少或为空");
  if (!isNonEmptyString(o.org)) add("org", "缺少或为空");
  if (typeof o.year !== "number") add("year", "需为数字年份");
  if (!isNonEmptyString(o.scope)) add("scope", "缺少或为空");
  if (!isNonEmptyString(o.summary)) add("summary", "缺少或为空");
  if (o.url !== undefined && typeof o.url !== "string") add("url", "需为字符串");
  return issues;
}

export function validateExpert(e: unknown, index: number): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const id = `experts[${index}]`;
  const add = (field: string, message: string) =>
    issues.push({ scope: "expert", id, field, message });

  if (typeof e !== "object" || e === null) {
    add("$", "不是对象");
    return issues;
  }
  const o = e as Record<string, unknown>;
  if (!isNonEmptyString(o.id)) add("id", "缺少或为空");
  if (!isNonEmptyString(o.name)) add("name", "缺少或为空");
  if (!isNonEmptyString(o.field)) add("field", "缺少或为空");
  if (!isNonEmptyString(o.affiliation)) add("affiliation", "缺少或为空");
  if (!isNonEmptyString(o.focus)) add("focus", "缺少或为空");
  if (o.note !== undefined && typeof o.note !== "string") add("note", "需为字符串");
  return issues;
}

export function validateTreatment(
  t: unknown,
  index: number,
  conceptIds: Set<string>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const id = `treatments[${index}]`;
  const add = (field: string, message: string) =>
    issues.push({ scope: "treatment", id, field, message });

  if (typeof t !== "object" || t === null) {
    add("$", "不是对象");
    return issues;
  }
  const o = t as Record<string, unknown>;

  if (!isNonEmptyString(o.disease) || !conceptIds.has(o.disease)) {
    add("disease", "引用了不存在的病种");
  }
  if (o.nonDrug !== undefined && !isStringArray(o.nonDrug)) {
    add("nonDrug", "需为字符串数组");
  }
  if (o.symptoms !== undefined) {
    if (!Array.isArray(o.symptoms)) {
      add("symptoms", "需为数组");
    } else {
      o.symptoms.forEach((s, i) => {
        if (typeof s !== "object" || s === null) {
          add(`symptoms[${i}]`, "不是对象");
          return;
        }
        const so = s as Record<string, unknown>;
        if (!isNonEmptyString(so.symptom)) add(`symptoms[${i}].symptom`, "缺少或为空");
        if (!isStringArray(so.drugs) || so.drugs.length === 0) {
          add(`symptoms[${i}].drugs`, "需为非空字符串数组");
        }
        if (so.note !== undefined && typeof so.note !== "string") {
          add(`symptoms[${i}].note`, "需为字符串");
        }
      });
    }
  }
  return issues;
}
