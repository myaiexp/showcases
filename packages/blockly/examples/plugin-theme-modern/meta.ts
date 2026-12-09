// blockly example: Modern Theme Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Modern Theme Plugin",
  summary: "The Modern theme package applied at injection and swapped against the classic theme with a toggle. Its flatter colours differ from Classic.",
  section: "Theme Plugins",
  tags: ["@blockly/theme-modern","theme","setTheme","Blockly.Themes.Classic"],
  docs: [
    "repo/packages/plugins/theme-modern/README.md",
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
