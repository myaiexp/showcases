// blockly example: Deuteranopia Theme Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Deuteranopia Theme Plugin",
  summary: "The Deuteranopia theme package applied at injection and swapped against the classic theme with a toggle. The palette stays distinguishable for red-green colour blindness (deuteranopia and protanopia).",
  section: "Theme Plugins",
  tags: ["@blockly/theme-deuteranopia","theme","setTheme","Blockly.Themes.Classic"],
  docs: [
    "repo/packages/plugins/theme-deuteranopia/README.md",
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
