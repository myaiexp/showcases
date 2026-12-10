// shiki example: Light and dark in one render
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Light and dark in one render",
  summary:
    "One render, two looks: the button flips a class on the wrapper and the code switches between Min Light and Nord with no new highlighting. With themes: { light, dark } each token carries its light colour inline and its dark one as --shiki-dark; the docs' few lines of class-based CSS do the switch.",
  section: "Dual Themes",
  tags: ["codeToHtml", "themes", "--shiki-dark", "--shiki-dark-bg"],
  docs: ["repo/docs/guide/dual-themes.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
