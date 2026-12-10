// shiki example: Languages inside languages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Languages inside languages",
  summary:
    "An HTML page with a style block and a script, a Vue component and a Markdown file with fenced code: each switches grammar mid-file, CSS inside HTML, TypeScript inside Vue. Grammars list the languages they embed, and loading the outer one loads those too.",
  section: "Languages",
  tags: ["codeToHtml", "embeddedLangs", "html", "vue", "markdown"],
  docs: ["repo/docs/languages.md", "repo/packages/types/src/langs.ts", "repo/docs/guide/load-lang.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
