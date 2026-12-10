// shiki example: Crossfade between two themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Crossfade between two themes",
  summary:
    "The code fades smoothly from Vitesse Light to Vitesse Dark and back, every token at once. With defaultColor: false Shiki writes only the CSS variables and leaves the colour to you, so a color-mix() between --shiki-light and --shiki-dark can blend them by any amount.",
  section: "Dual Themes",
  tags: ["codeToHtml", "defaultColor: false", "--shiki-light", "--shiki-dark", "color-mix"],
  docs: ["repo/docs/guide/dual-themes.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
