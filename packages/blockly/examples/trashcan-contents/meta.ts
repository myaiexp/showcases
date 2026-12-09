// blockly example: Trashcan Contents Limit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Trashcan Contents Limit",
  summary: "Deleted blocks pile up in the trashcan, which keeps only the last three. Click the trashcan to see them and drag one back onto the workspace.",
  section: "Workspace",
  tags: ["trashcan","maxTrashcanContents","dispose"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
