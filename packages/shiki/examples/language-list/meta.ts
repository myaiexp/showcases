// shiki example: All bundled languages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "All bundled languages",
  summary:
    "Search the 240-odd grammars Shiki bundles by name, id or alias, from ABAP to Zig. Pick one and its grammar loads and highlights its own name, which shows what the alias resolves to.",
  section: "Languages",
  tags: ["bundledLanguagesInfo", "aliases", "codeToHtml"],
  docs: ["repo/docs/languages.md", "repo/packages/types/src/langs.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
