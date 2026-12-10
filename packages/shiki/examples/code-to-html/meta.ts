// shiki example: codeToHtml in one call
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "codeToHtml in one call",
  summary:
    "Pick a language and a theme and the code repaints. One awaited call does it all: codeToHtml loads the grammar and theme on first use, caches them, and returns HTML with inline colours, so the page needs no stylesheet for it.",
  section: "Usage",
  tags: ["codeToHtml", "lang", "theme"],
  docs: ["repo/docs/guide/install.md", "repo/docs/guide/shorthands.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
