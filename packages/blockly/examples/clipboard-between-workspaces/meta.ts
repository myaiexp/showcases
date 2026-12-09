// blockly example: Paste into Another Workspace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Paste into Another Workspace",
  summary: "The default shortcuts paste only into the workspace a block came from, but copy data is plain data: here it is pasted into a second workspace on the right with clipboard.paste.",
  section: "Copy & Paste",
  tags: ["clipboard.copy","clipboard.paste","WorkspaceSvg","ICopyData"],
  docs: [
    "repo/packages/docs/docs/guides/configure/copy-paste.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
