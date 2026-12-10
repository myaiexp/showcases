// shiki example: The light-dark() function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The light-dark() function",
  summary:
    "No dark-mode CSS at all: with defaultColor: 'light-dark()' every token's colour is written as light-dark(light, dark), and the browser picks one from the color-scheme of the element. Flipping color-scheme on the wrapper switches the code.",
  section: "Dual Themes",
  tags: ["codeToHtml", "defaultColor: 'light-dark()'", "color-scheme"],
  docs: ["repo/docs/guide/dual-themes.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
