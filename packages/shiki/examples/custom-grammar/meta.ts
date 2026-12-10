// shiki example: A grammar of your own
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A grammar of your own",
  summary:
    "A made-up recipe language, highlighted: headings, servings, quantities, @ingredients and ~timers. Its TextMate grammar is a small object of regular expressions naming scopes, passed to createHighlighter like a bundled language, and any theme colours those scopes.",
  section: "Languages",
  tags: ["createHighlighter", "LanguageRegistration", "scopeName", "patterns", "repository"],
  docs: ["repo/docs/guide/load-lang.md", "repo/packages/types/src/langs.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
