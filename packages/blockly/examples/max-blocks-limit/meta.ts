// blockly example: Block Budget
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block Budget",
  summary: "A student exercise with a budget of six blocks. The readout counts the blocks left; once it reaches zero, flyout blocks turn disabled and cannot be dragged out.",
  section: "Workspace",
  tags: ["maxBlocks","remainingCapacity","getAllBlocks","addChangeListener"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
