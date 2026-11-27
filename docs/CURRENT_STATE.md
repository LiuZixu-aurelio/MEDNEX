# 当前开发状态（CURRENT_STATE）

> **高频更新。** 每次任务开始读它恢复上下文，任务结束更新它。
> 只反映「最新真实状态」，不保留历史（历史决策去 `DECISIONS.md`）。

**最后更新**：2026-11-27

---

## 1. 现在在做什么（一句话）

MEDNEX 已从 CKM 扩展为 **CKLM（心血管-肾脏-肺-代谢）**：四器官可视化 + 疾病详情（含用药与起效）+ 可跳转的指南库，dev 服务器运行中。

---

## 2. 已完成 ✅

**文档规范**
- `AGENTS.md`（含 §7 文档写作规范、CKLM 定位）、`PROJECT_MEMORY`、`PRODUCT`、`ARCHITECTURE`、`DESIGN`（§11 可视化规范，含肺色板）、`DECISIONS`（ADR-003~006）。

**内容（content/ckm/*.yaml）**
- concepts 40 个：疾病 15 / 机制 10 / 药物 7 / 指标 8；edges 99 条；stages 6 期；guidelines 10 条；experts 12 位。
- 器官维度 5 个：heart / kidney / **lung** / metabolic / vascular。
- 肺维度：OSA、COPD、肺动脉高压/肺心病、慢性低氧血症、CPAP、SpO2。
- 校验通过：无重复 id、无悬空边、来源全部可解析。

**前端**
- Next.js 15 + React 19 + Tailwind 4；`typecheck` / `build` 通过。
- 内容管线：`lib/content`（加载→校验→失败即抛错）、`lib/graph`（过滤/邻接/BFS/药物-器官矩阵/治疗查询）、`lib/labels`（客户端安全常量）。
- 页面：`/` 首页、`/learn`、`/map` 疾病地图、`/map/[id]` **疾病详情**、`/graph` 因果图谱、`/stages`、`/drugs`、`/glossary`、`/guidelines` 指南库、`/guidelines/[id]` **指南详情**、`/experts` 专家。
- 疾病详情：三层文字、治疗药物（含作用说明 + 证据强度 + 来源）、影响关系、相关指标、红旗信号、来源（可跳指南）。
- 指南：列表可点进详情；详情展示引用该指南的概念与「药物→靶点」证据，可回跳病种/图谱。

---

## 3. 进行中 🚧

| 任务 | 进度 | 卡点 / 备注 |
|---|---|---|
| dev 服务器 | 运行中 | `pnpm dev`，`http://localhost:3000` |
| 三层文字切换 | 0% | 数据已备（`plain`/`advanced`/`pro`），UI 未做 |
| 医学审核 | 0% | 需临床医生复核 `content/ckm/*.yaml`（含肺维度） |

---

## 4. 下一步 ⏭️

- [ ] 三层文字切换（`LayerToggle` + localStorage）。
- [ ] 图谱增强：路径动画、默认 20 节点折叠、移动端适配。
- [ ] KDIGO G×A 热力网格；肺相关指标（SpO2/夜间血氧）可视化。
- [ ] 测验模块（由边自动生成）。
- [ ] 为指南补充可核验的官方 `url`（当前留空，避免错误链接）。
- [ ] 配置 Vitest + Playwright。
- [ ] 临床审核全部内容。

---

## 5. 已知问题 / 坑 🐛

- **待医学审核**：所有医学表述与来源均需临床医生复核；肺维度为本项目教学扩展，非 AHA 官方 CKLM。
- 指南 `url` 暂未填官方链接（避免不准确）；详情页已支持外部链接按钮，补 url 即生效。
- **勿在 dev 运行时执行 `build`**：两者共用 `.next` 会导致 dev 缓存损坏（需删 `.next` 重启）。
- 图谱为确定性聚簇布局，节点增多后需换力导向。
- 各 AI 工具 skill 目录约定不同，`skills/design-taste/SKILL.md` 按目标工具放置。

---

## 6. 快速启动（本地）

```bash
pnpm install    # 安装依赖
pnpm dev        # 开发服务器 → http://localhost:3000
pnpm build      # 生产构建（会校验 content/ckm/*.yaml）——先停 dev
pnpm typecheck  # 类型检查
```

---

## 7. 环境 / 分支说明

- 当前分支：main
- Node 22.12.0 / pnpm 10.33.3
- 环境变量：无
- 部署状态：未部署
