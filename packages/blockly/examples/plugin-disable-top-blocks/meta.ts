// blockly example: Disable Top Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Disable Top Blocks",
  summary: "Blocks that are not inside an event or start block are disabled automatically, and re-enabled when connected. The plugin changes the Disable menu item; it is switched off again when the example is removed.",
  section: "Workspace Plugins",
  tags: ["@blockly/disable-top-blocks","DisableTopBlocks","Events.disableOrphans","blockDisable"],
  docs: [
    "repo/packages/plugins/disable-top-blocks/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
