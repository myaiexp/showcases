// blockly example: Block Colour Contrast
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block Colour Contrast",
  summary: "Accessibility guidance asks for 4.5 to 1 contrast. The panel measures the contrast of each block's fill with its text colour, so you can see which hues need a theme with higher contrast.",
  section: "Accessibility",
  tags: ["getColour","utils.colour.parse","WCAG contrast","themes"],
  docs: [
    "repo/packages/docs/docs/guides/configure/colour-a11y.mdx",
    "repo/packages/docs/docs/guides/app-integration/accessibility/best-practices.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
