// blockly example: Dark Theme Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Dark Theme Plugin",
  summary: "The Dark theme package applied at injection and swapped against the classic theme with a toggle. This gallery's stages use it by default.",
  section: "Theme Plugins",
  tags: ["@blockly/theme-dark","theme","setTheme","Blockly.Themes.Classic"],
  docs: [
    "repo/packages/plugins/theme-dark/README.md",
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
