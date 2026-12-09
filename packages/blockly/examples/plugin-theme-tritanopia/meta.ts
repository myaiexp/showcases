// blockly example: Tritanopia Theme Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tritanopia Theme Plugin",
  summary: "The Tritanopia theme package applied at injection and swapped against the classic theme with a toggle. The palette avoids blue-yellow confusion.",
  section: "Theme Plugins",
  tags: ["@blockly/theme-tritanopia","theme","setTheme","Blockly.Themes.Classic"],
  docs: [
    "repo/packages/plugins/theme-tritanopia/README.md",
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
