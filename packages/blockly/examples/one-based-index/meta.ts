// blockly example: One-based or Zero-based Lists
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "One-based or Zero-based Lists",
  summary: "A list-item block generates different JavaScript when oneBasedIndex is on: the first item is 1 or 0. Toggle it and read the generated line.",
  section: "Workspace",
  tags: ["oneBasedIndex","lists_getIndex","workspaceToCode"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
