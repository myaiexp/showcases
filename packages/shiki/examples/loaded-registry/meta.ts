// shiki example: What a highlighter has loaded
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "What a highlighter has loaded",
  summary:
    "Highlight a few languages and watch the highlighter's registry grow: getLoadedLanguages lists every grammar now in memory, embedded ones included (HTML pulls in CSS and JavaScript), and getLoadedThemes the themes. resolveLangAlias turns aliases like py back into ids.",
  section: "Usage",
  tags: ["getLoadedLanguages", "getLoadedThemes", "resolveLangAlias", "loadLanguage", "createHighlighter"],
  docs: ["repo/packages/types/src/highlighter.ts", "repo/docs/guide/install.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
