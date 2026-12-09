// blockly example: Theme Name as a CSS Class
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Theme Name as a CSS Class",
  summary: "Blockly adds \"<theme name>-theme\" to the injection div, so CSS can restyle parts a theme cannot reach. Here the neon theme adds a glow to logic blocks through that class.",
  section: "Appearance",
  tags: ["Theme.getClassName","injectionDiv","CSS"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx",
    "repo/packages/docs/docs/guides/configure/appearance/css.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
