// mosaic-vgplot example: denseLine normalize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "denseLine normalize",
  summary: "Three hundred random walks generated in SQL, drawn as line density. A menu toggles normalize: arc-length normalization stops steep stretches from dominating the picture.",
  section: "Density marks",
  tags: ["denseLine", "normalize", "createTable", "menu"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
