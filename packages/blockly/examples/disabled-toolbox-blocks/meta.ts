// blockly example: Disabled Blocks in the Toolbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Disabled Blocks in the Toolbox",
  summary: "Two blocks are available and a third, the square root, is disabled in the toolbox definition. A script flips it with setDisabledReason through the flyout workspace.",
  section: "Toolbox",
  tags: ["disabled","setDisabledReason","getFlyout"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/preset.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
