// shiki example: Language aliases
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Language aliases",
  summary:
    "Code fences in the wild say things like jsx-ish, shell-session or mycfg. The langAlias option maps your own names onto loaded grammars, so lang: 'mycfg' highlights as INI and lang: 'dockerish' as Dockerfile.",
  section: "Languages",
  tags: ["createHighlighter", "langAlias", "resolveLangAlias"],
  docs: ["repo/docs/guide/load-lang.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
