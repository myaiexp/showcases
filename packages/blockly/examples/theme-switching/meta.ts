// blockly example: Switching Themes at Runtime
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Switching Themes at Runtime",
  summary: "Block and category definitions name styles, not colours, so one setTheme call restyles everything. Pick Dusk, Dawn or Classic.",
  section: "Appearance",
  tags: ["setTheme","Theme.defineTheme","getTheme","THEME_CHANGE"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
