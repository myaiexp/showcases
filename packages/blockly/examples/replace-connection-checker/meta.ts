// blockly example: Replace the Connection Checker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Replace the Connection Checker",
  summary: "The connection checker decides which blocks may snap together. This one adds a house rule that an if block cannot go inside another if. The readout asks the checker directly.",
  section: "Workspace",
  tags: ["plugins.connectionChecker","ConnectionChecker","doTypeChecks","canConnect"],
  docs: [
    "repo/packages/docs/docs/guides/configure/customization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
