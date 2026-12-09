// blockly example: Theme Block Styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Theme Block Styles",
  summary: "A greenhouse theme defined with Theme.defineTheme: each block style has a primary, secondary (shadow) and tertiary (border) colour. Switch to the stock theme to compare.",
  section: "Appearance",
  tags: ["Theme.defineTheme","blockStyles","colourPrimary","colourSecondary","colourTertiary","setTheme"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/themes.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
