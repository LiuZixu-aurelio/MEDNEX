"use client";

import Link from "next/link";
import { useState } from "react";

type Lesson = {
  id: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  start?: boolean;
  flow?: string[];
  detail: string[];
  bullets?: string[];
};

const LESSONS: Lesson[] = [
  {
    id: "L1",
    title: "认知：什么是 CKLM",
    body: "CKLM 不是几种独立的病，而是一块共同土壤上的几棵树。先建立「心、肾、肺、代谢是一体」的直觉。",
    href: "/map/obesity",
    cta: "从「肥胖」开始看",
    start: true,
    flow: [
      "肥胖 / 内脏脂肪增多（最直观的起点）",
      "胰岛素抵抗：身体对胰岛素不敏感，只好分泌更多",
      "血压、血糖、血脂一起变差（三高）",
      "心脏、肾脏、肺逐渐受损（心衰、蛋白尿、低氧）",
    ],
    detail: [
      "把身体想成一座城市：心脏是水泵，肾脏是净水厂，肺是通风系统，代谢是燃料供应。它们共用同一套血管和信号系统。",
      "所以它们不是各病各的：一个系统出问题，会通过血管、炎症和激素把别的系统也拖下水。比如肥胖让胰岛素抵抗，进而升血压、升血糖，最后伤肾、伤心。",
      "CKLM 就是这个框架：C＝心血管，K＝肾脏，L＝肺，M＝代谢。把四者放在一张图里，才能看清「上游原因」和「下游后果」。",
      "为什么从肥胖开始？因为肥胖 / 内脏脂肪最直观、也最可干预；看懂它如何一步步影响心、肾、肺，后面的机制就顺了。",
    ],
    bullets: [
      "共同土壤：内脏脂肪、胰岛素抵抗、慢性炎症、低氧、RAAS 激活。",
      "互相加重：心衰让肾淤血，肾病让血压更高，OSA / 低氧让血压和血糖更难控制。",
      "记住一句话：治上游，往往能同时帮到多个器官。",
    ],
  },
  {
    id: "L2",
    title: "地图：里面有哪些病",
    body: "按器官浏览 CKLM 的核心病种：心脏、肾脏、肺、代谢、血管。",
    href: "/map",
    cta: "打开疾病地图",
    detail: [
      "疾病地图把每个病按器官归位，点开就能看到：它是什么、有哪些上游原因、会带来哪些下游影响，以及用什么药。",
      "先按器官认病，再顺着箭头看它们怎么互相牵连，比死记病名更有效。",
    ],
    bullets: [
      "心脏：心衰、冠心病、房颤。",
      "肾脏：慢性肾脏病（CKD）、糖尿病肾病。",
      "肺：阻塞性睡眠呼吸暂停（OSA）、慢阻肺（COPD）、肺动脉高压。",
      "代谢：肥胖、糖尿病前期、2 型糖尿病、血脂异常、脂肪肝。",
      "血管：高血压、动脉粥样硬化性心血管病（ASCVD）。",
    ],
  },
  {
    id: "L3",
    title: "机制：它们怎么互相拖累",
    body: "几条主干机制把病连成一张网：胰岛素抵抗、脂肪组织功能障碍、RAAS 激活、交感激活、慢性炎症、肾小球高滤过、低氧。",
    href: "/graph",
    cta: "打开因果图谱",
    detail: [
      "机制是「为什么」：为什么肥胖会升血压？为什么糖尿病会伤肾？答案都在这几条通路上。",
      "在因果图谱里悬停、点击节点，试着从「肥胖」一路走到「心力衰竭」，你会看到它经过了哪些中间站。",
    ],
    bullets: [
      "肥胖 → 胰岛素抵抗 → 高胰岛素血症 → 钠潴留、交感激活 → 血压升高。",
      "高血糖 → 肾小球高滤过 → 蛋白尿 → 肾功能下降。",
      "OSA / 低氧 → 交感与 RAAS 激活 → 血压升高、心肾负担加重。",
      "慢性炎症贯穿始终，是各器官共同的「背景噪音」。",
    ],
  },
  {
    id: "L4",
    title: "决策：分期与治疗",
    body: "0–4b 期各期该做什么；为什么 SGLT2i、GLP-1 RA、finerenone、RASi 被称为「四把共用杠杆」。",
    href: "/stages",
    cta: "看分期阶梯",
    detail: [
      "分期回答「现在处于哪一步、下一步该做什么」：从 0 期无危险因素，到 1 期肥胖 / 脂肪功能障碍，2 期出现代谢或肾脏危险因素，3 期亚临床损伤，4 期临床疾病。",
      "四把共用杠杆之所以重要，是因为它们一药多器官：既能降糖 / 减重，又能护心、护肾。治疗不只是「对症」，更是打断链条。",
    ],
    bullets: [
      "SGLT2i：降糖 + 护心 + 护肾。",
      "GLP-1 RA：降糖 + 减重 + 心血管获益。",
      "finerenone：抗纤维化、减少蛋白尿。",
      "RASi：降压 + 减少蛋白尿、延缓 CKD。",
    ],
  },
  {
    id: "L5",
    title: "综合：用病例串起来",
    body: "把前面学到的东西放进一个虚拟患者身上，看干预前后两条时间线如何分叉。",
    href: "/drugs",
    cta: "先看药物矩阵",
    detail: [
      "真实患者往往同时有好几个问题：肥胖、血糖偏高、血压高、尿里有蛋白。综合阶段就是练习「先抓哪一环、用什么药、预期改善什么」。",
      "病例模块建设中；在此之前，可以先用药物矩阵理解「一药多器官」的证据强度。",
    ],
    bullets: [
      "先找上游：肥胖、胰岛素抵抗、低氧。",
      "再看下游：心、肾、肺有没有已经受损。",
      "选能同时覆盖多个环节的药，并监测关键指标（血压、HbA1c、UACR、eGFR）。",
    ],
  },
];

function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className="mt-3 space-y-3 border-l-2 pl-4" style={{ borderColor: "var(--separator)" }}>
      {steps.map((s, i) => (
        <li
          key={i}
          className="learn-step flex items-start gap-2"
          style={{ animationDelay: `${i * 0.35}s` }}
        >
          <span className="learn-step-num">{i + 1}</span>
          <span className="text-sm leading-relaxed">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function LearnLessons() {
  const [openId, setOpenId] = useState<string | null>("L1");

  return (
    <ol className="space-y-4">
      {LESSONS.map((l) => {
        const open = openId === l.id;
        return (
          <li key={l.id} className="card">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setOpenId(open ? null : l.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenId(open ? null : l.id);
                }
              }}
              className="w-full text-left cursor-pointer"
              aria-expanded={open}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                    style={{ background: "var(--accent)" }}
                  >
                    {l.id}
                  </span>
                  {l.start ? (
                    <span className="tag !py-0.5" style={{ color: "var(--success)" }}>
                      建议从这里开始
                    </span>
                  ) : null}
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold mb-1">{l.title}</h2>
                  <p className="text-sm muted leading-relaxed">{l.body}</p>
                </div>
                <span className="text-sm shrink-0" style={{ color: "var(--accent)" }}>
                  {open ? "收起 ↑" : "展开 ↓"}
                </span>
              </div>
            </div>

            {open ? (
              <div className="mt-5 pt-5" style={{ borderTop: "1px solid var(--separator)" }}>
                {l.flow && l.flow.length > 0 ? (
                  <div className="mb-4">
                    <div className="text-sm font-semibold mb-1">一分钟看懂</div>
                    <Flow steps={l.flow} />
                  </div>
                ) : null}

                <div className="space-y-3">
                  {l.detail.map((p, i) => (
                    <p key={i} className="text-sm leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>

                {l.bullets && l.bullets.length > 0 ? (
                  <ul className="mt-4 space-y-1.5">
                    {l.bullets.map((b, i) => (
                      <li key={i} className="text-sm flex gap-2 leading-relaxed">
                        <span aria-hidden style={{ color: "var(--success)" }}>
                          ✓
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <Link href={l.href} className="btn-secondary !h-9 !px-4 !text-sm inline-flex mt-5">
                  {l.cta} →
                </Link>
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
