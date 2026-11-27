# 技术架构（ARCHITECTURE）

> 涉及目录结构、模块划分、依赖、数据模型、接口时先读本文件。
> 重大架构变更需同步在 `docs/DECISIONS.md` 记录 ADR。

---

## 1. 技术栈

| 层 | 选型 |
|---|---|
| 语言 | TypeScript（`strict`） |
| 框架 | Next.js（App Router） |
| 样式 | Tailwind CSS + shadcn/ui（遵循 `docs/DESIGN.md` tokens） |
| 包管理器 | pnpm |
| 构建 | Next.js（构建期加载并校验 `content/*.yaml`） |
| 可视化 | D3 / visx（统计图）+ react-force-graph（知识图谱）+ Framer Motion（动效） |
| 内容 | YAML（`content/ckm/*.yaml`）+ MDX（长文本课程） |
| 状态 | Zustand + localStorage（第一版无账号） |
| 测试 | Vitest（单元）+ Playwright（端到端） |
| 部署 | Vercel（SSG + 按需客户端渲染重交互组件） |

---

## 2. 目录结构

```
MEDNEX/
├── content/
│   └── ckm/
│       ├── concepts.yaml   # 节点：疾病/机制/药物/指标
│       ├── edges.yaml      # 边：关系 + 强度 + 证据
│       └── stages.yaml     # 分期 0–4b 定义与干预
├── src/
│   ├── app/                # 路由（App Router）
│   │   ├── page.tsx        # 首页
│   │   ├── learn/          # 五阶路径
│   │   ├── map/            # 疾病地图
│   │   ├── graph/          # 因果图谱（客户端渲染）
│   │   ├── stages/         # 分期
│   │   ├── drugs/          # 药物-器官矩阵
│   │   ├── cases/          # 病例推演
│   │   └── glossary/       # 术语表
│   ├── features/           # 按功能组织，自包含
│   │   ├── learn/
│   │   ├── graph/
│   │   ├── map/
│   │   ├── drugs/
│   │   ├── cases/
│   │   └── quiz/
│   ├── components/         # 通用 UI（Button/Card/Dialog…）
│   └── lib/
│       ├── schema.ts       # 内容类型 + 运行时校验
│       ├── graph.ts        # YAML → 校验 → 派生视图
│       └── content.ts      # 构建期读取与缓存
├── docs/                   # 项目文档
└── tests/
```

> 约定：**按功能（feature）而非按类型（type）组织**，便于隔离与删除。

---

## 3. 模块划分

| 模块 | 职责 | 依赖 | 对外接口 |
|---|---|---|---|
| `lib/content` | 构建期读取 YAML、校验、缓存 | `lib/schema` | `loadGraph()` / `loadStages()` |
| `lib/graph` | 图查询与派生（路径、邻接、按器官/分期过滤） | `lib/content` | `neighbors(id)` / `pathBetween(a,b)` / `byOrgan(o)` |
| `features/graph` | 因果图谱渲染与交互 | `lib/graph`、react-force-graph | `<GraphExplorer/>` |
| `features/map` | 疾病地图（器官/分期/搜索） | `lib/graph` | `<DiseaseMap/>` |
| `features/drugs` | 药物-器官获益矩阵 | `lib/graph` | `<DrugMatrix/>` |
| `features/learn` | 五阶路径编排与三层文字切换 | `lib/content` | `<Lesson/>` / `<LayerToggle/>` |
| `features/quiz` | 测验生成（由边派生）与间隔重复 | `lib/graph` | `<Quiz/>` |
| `features/cases` | 病例分支推演与时间线 | `lib/graph` | `<CasePlayer/>` |

---

## 4. 数据模型 / 关键类型

> 单一事实来源：所有可视化视图都从这份图渲染。字段与 `content/ckm/*.yaml` 一一对应。

```ts
export type Organ = 'heart' | 'kidney' | 'lung' | 'metabolic' | 'vascular';

export type ConceptType =
  | 'disease'    // 高血压、CKD、T2DM、心衰…
  | 'mechanism'  // 胰岛素抵抗、RAAS 激活、容量负荷…
  | 'drug'       // SGLT2i、GLP-1 RA、finerenone…
  | 'stage'      // 0 / 1 / 2 / 3 / 4a / 4b
  | 'marker'     // eGFR、UACR、HbA1c、腰围…
  | 'symptom'    // 水肿、乏力、夜尿…
  | 'test';      // UACR 筛查、冠脉钙化评分…

export type Relation =
  | 'causes'     // A 导致 B
  | 'worsens'    // A 加重 B（不一定是因果）
  | 'protects'   // A 改善/保护 B
  | 'treats'     // 药物 A 治疗 B
  | 'marker_of'  // A 是 B 的标记
  | 'coexists';  // 常共存，机制未明

export type StageId = 0 | 1 | 2 | 3 | '4a' | '4b';

export type Concept = {
  id: string;                 // kebab-case，如 'insulin-resistance'
  type: ConceptType;
  name: string;               // 中文名
  abbr?: string;              // 英文缩写，如 'eGFR'
  plain: string;              // 通俗层：≤ 60 字，比喻优先
  advanced: string;           // 进阶层：医学生可读
  pro?: string;               // 专业层：含指南口径
  organs: Organ[];
  stages: StageId[];
  redFlags?: string[];        // 出现即建议就医的信号
  sources: string[];          // 指南/文献标识，如 'AHA-2023-CKM-Advisory'
  updatedAt: string;          // 内容更新日期（ISO 8601）
};

export type Edge = {
  from: string;
  to: string;
  relation: Relation;
  strength: 1 | 2 | 3;        // 1 弱 2 中 3 强（决定边宽与默认显隐）
  note?: string;              // 一句话解释这条边
  evidence?: string;          // 支撑证据（试验名 / 指南章节）
};

export type Stage = {
  id: StageId;
  name: string;
  definition: string;
  population: string;
  actions: string[];          // 该期干预清单（教学层面）
  redFlags?: string[];
  sources: string[];
};
```

**关系词表只保留 6 种**，刻意限制——足以表达 CKM 关系，又能让用户一眼读懂。

**一份数据派生的视图**：

| 视图 | 数据来源 |
|---|---|
| 因果图谱 | 全量 `Concept` + `Edge` |
| 疾病地图 | `type === 'disease'`，按 `organs` / `stages` 分组 |
| 药物-器官矩阵 | `type === 'drug'` × `organs`，强度取自 `treats` 边 |
| 术语词典 | 全量 `Concept` 的 `name` + `abbr` + `plain` |
| 测验题 | 由 `Edge` 自动生成（「X 会导致 Y 吗？」）与 `stages` 归类题 |

---

## 5. 内容管线（YAML → 校验 → 构建）

1. 构建期由 `lib/content` 读取 `content/ckm/*.yaml`。
2. 用 `lib/schema` 校验：字段完整、`from`/`to` 引用的节点必须存在、`relation` 合法、`strength ∈ {1,2,3}`。
3. **校验失败即构建失败**，防止内容错误上线。
4. 校验通过后序列化为只读图，供 `lib/graph` 查询、各 feature 渲染。

> 升级路径：`lib/schema` 当前用零依赖运行时守卫；如引入 `zod`，需在 `DECISIONS.md` 记录 ADR。

---

## 6. 编码约定

- **命名**：文件 `kebab-case`，类型 `PascalCase`，变量/函数 `camelCase`。
- **导入顺序**：标准库 → 第三方 → 内部（绝对路径 `@/`）。
- **错误处理**：统一错误类型；内容校验错误需给出文件、字段与原因。
- **日志**：禁止 `console.log` 进生产；构建期用结构化日志。
- **状态管理**：Zustand 仅存放跨组件 UI 状态与学习进度；服务端/构建期数据不进 store。
- **组件**：重交互可视化用 `dynamic(..., { ssr: false })` 单独加载，避免拖慢首屏。

---

## 7. 安全与隐私

- 不提交密钥；使用 `.env` + `.gitignore`。
- 用户输入必须校验与转义（搜索框、测验答案）。
- 第一版不采集个人健康数据；如未来引入账号，需重新评估隐私与合规（记录 ADR）。
- 外部来源链接使用 `rel="noopener noreferrer"`。

---

## 8. 性能预算

- 首屏 JS < 200KB gzip；图谱等重库按路由/交互懒加载。
- LCP < 2.5s（4G）。
- 图谱默认渲染节点 ≤ 20，超量走渐进展开。
