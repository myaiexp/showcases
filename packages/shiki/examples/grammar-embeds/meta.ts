// shiki example: A grammar that embeds JavaScript
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A grammar that embeds JavaScript",
  summary:
    "A home-made notebook format where :::js blocks hold real JavaScript. The custom grammar marks the block and includes source.js inside it, and embeddedLangs makes sure the JavaScript grammar is loaded alongside.",
  section: "Languages",
  tags: ["LanguageRegistration", "embeddedLangs", "include", "contentName", "createHighlighter"],
  docs: ["repo/docs/guide/load-lang.md", "repo/packages/types/src/langs.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
