// blockly example: Limit Blocks per Type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Limit Blocks per Type",
  summary: "Each block type has its own allowance: one if block, two number blocks and any number of print blocks. A type at its limit shows as disabled in the flyout.",
  section: "Workspace",
  tags: ["maxInstances","remainingCapacityOfType","getBlocksByType"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
