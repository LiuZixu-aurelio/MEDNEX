"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { GLOSSARY_TERMS, type GlossaryTerm } from "@/lib/glossary-terms";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 把正文中的专业术语自动包成「高亮 + 悬浮解释 + 链接术语」。
 * 每个术语在一段文本里只链接第一次，避免刷屏。
 */
export function GlossaryText({ text }: { text: string }) {
  const { pattern, lookup } = useMemo(() => {
    const entries: { alias: string; term: GlossaryTerm }[] = [];
    for (const term of GLOSSARY_TERMS) {
      entries.push({ alias: term.term, term });
      for (const alias of term.aliases ?? []) entries.push({ alias, term });
    }
    entries.sort((a, b) => b.alias.length - a.alias.length);
    const lookup = new Map<string, GlossaryTerm>();
    for (const e of entries) lookup.set(e.alias, e.term);
    const pattern = new RegExp(
      `(${entries.map((e) => escapeRegExp(e.alias)).join("|")})`,
      "g",
    );
    return { pattern, lookup };
  }, []);

  const nodes: ReactNode[] = [];
  const seen = new Set<string>();
  let last = 0;

  pattern.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const index = match.index;
    const token = match[0];
    if (index > last) nodes.push(text.slice(last, index));

    const term = lookup.get(token);
    if (term && !seen.has(term.id)) {
      seen.add(term.id);
      nodes.push(
        <Link
          key={`${term.id}-${index}`}
          href={term.href}
          className="gloss"
          data-tip={term.short}
        >
          {token}
        </Link>,
      );
    } else {
      nodes.push(token);
    }

    last = index + token.length;
    if (token.length === 0) pattern.lastIndex += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));

  return <>{nodes}</>;
}
