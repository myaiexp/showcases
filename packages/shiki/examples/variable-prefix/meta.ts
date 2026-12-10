// shiki example: Custom variable prefix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom variable prefix",
  summary:
    "The generated HTML shown as text with its CSS variables renamed to --code-dark and friends. cssVariablePrefix changes the names Shiki writes, so they fit your own naming or avoid clashing with other Shiki output on the page.",
  section: "Dual Themes",
  tags: ["codeToHtml", "cssVariablePrefix", "themes"],
  docs: ["repo/docs/guide/dual-themes.md", "repo/packages/types/src/options.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
