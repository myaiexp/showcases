// blockly example: Reflow after Every Drag
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reflow after Every Drag",
  summary: "An accessibility option from the best practices: a listener calls cleanUp after each block move so the program stays a single vertical column. Toggle it to let blocks stay where you drop them.",
  section: "Accessibility",
  tags: ["workspace.cleanUp","BLOCK_MOVE","Events.BLOCK_MOVE","reflow"],
  docs: [
    "repo/packages/docs/docs/guides/app-integration/accessibility/best-practices.mdx",
    "repo/packages/docs/docs/guides/configure/keyboard-nav.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
