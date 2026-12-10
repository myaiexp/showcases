// shiki example: Plain text fallback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Plain text fallback",
  summary:
    "Highlight what users paste without knowing every language: a name Shiki has is used, anything else falls back to 'text', which keeps the theme's background and line markup but colours nothing. txt and plain are aliases for it.",
  section: "Languages",
  tags: ["codeToHtml", "lang: 'text'", "bundledLanguages"],
  docs: ["repo/docs/languages.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
