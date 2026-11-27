import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MEDNEX · CKLM 可视化学习",
  description:
    "面向零基础的 CKLM（心血管-肾脏-肺-代谢）综合征可视化学习产品：看清病种、机制、分期与治疗。",
};

const NAV = [
  { href: "/", label: "首页" },
  { href: "/learn", label: "学习路径" },
  { href: "/map", label: "疾病地图" },
  { href: "/graph", label: "因果图谱" },
  { href: "/stages", label: "分期" },
  { href: "/drugs", label: "药物矩阵" },
  { href: "/glossary", label: "术语" },
  { href: "/guidelines", label: "指南" },
  { href: "/experts", label: "专家" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <div className="container flex items-center justify-between h-14">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white text-sm font-bold"
                style={{ background: "var(--accent)" }}
              >
                M
              </span>
              <span className="font-semibold tracking-tight">MEDNEX</span>
            </Link>
            <nav className="scroll-x flex items-center gap-1 ml-4">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="nav-link whitespace-nowrap">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main>{children}</main>

        <footer className="mt-24 border-t" style={{ borderColor: "var(--separator)" }}>
          <div className="container py-10 text-sm muted">
            <p className="mb-2 font-medium" style={{ color: "var(--text)" }}>
              本站内容仅供科普学习，不构成诊断或治疗建议。
            </p>
            <p>
              医学内容参考 AHA 2023 CKM 顾问文件、KDIGO、ADA 等指南框架，仍在临床审核中；
              具体诊疗请咨询专业医生。© {new Date().getFullYear()} MEDNEX
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
