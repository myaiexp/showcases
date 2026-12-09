// blockly example: High Contrast Theme Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "High Contrast Theme Plugin",
  summary: "The High contrast theme package applied at injection and swapped against the classic theme with a toggle. Block colours, borders and text are pushed apart for low vision.",
  section: "Theme Plugins",
  tags: ["@blockly/theme-highcontrast","theme","setTheme","Blockly.Themes.Classic"],
  docs: [
    "repo/packages/plugins/theme-highcontrast/README.md",
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
