// blockly example: Use the Click Location
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Use the Click Location",
  summary: "A workspace menu item receives the pixel location of the click and converts it to workspace coordinates to place a new block there. The card simulates clicks at set points.",
  section: "Context Menus",
  tags: ["callback","location","screenToWorkspaceCoordinates","serialization.blocks.append"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/callback.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
