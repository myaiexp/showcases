// shiki example: An injection grammar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "An injection grammar",
  summary:
    "TODO and FIXME stand out in the comments of TypeScript, Python and Rust alike. One small grammar with injectTo and an injection selector for comments adds its pattern inside other languages' comments, the way VS Code extensions extend grammars they do not own.",
  section: "Languages",
  tags: ["LanguageRegistration", "injectTo", "injectionSelector", "createHighlighter"],
  docs: ["repo/packages/types/src/langs.ts", "repo/docs/guide/load-lang.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
