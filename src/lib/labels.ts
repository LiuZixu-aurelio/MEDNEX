import type { ConceptType, Organ, Relation } from "./schema";

/** 客户端安全的展示常量（不依赖 node/fs），供服务端与客户端共用。 */

export const ORGAN_LABEL: Record<Organ, string> = {
  heart: "心脏",
  kidney: "肾脏",
  lung: "肺",
  metabolic: "代谢",
  vascular: "血管",
  oncology: "肿瘤",
};

export const ORGAN_COLOR: Record<Organ, string> = {
  heart: "var(--organ-heart)",
  kidney: "var(--organ-kidney)",
  lung: "var(--organ-lung)",
  metabolic: "var(--organ-metabolic)",
  vascular: "var(--organ-vascular)",
  oncology: "var(--organ-oncology)",
};

export const TYPE_LABEL: Record<ConceptType, string> = {
  disease: "疾病",
  mechanism: "机制",
  drug: "药物",
  stage: "分期",
  marker: "指标",
  symptom: "症状",
  test: "检查",
};

export const RELATION_LABEL: Record<Relation, string> = {
  causes: "导致",
  worsens: "加重",
  protects: "保护",
  treats: "治疗",
  marker_of: "是…的指标",
  coexists: "常共存",
};
