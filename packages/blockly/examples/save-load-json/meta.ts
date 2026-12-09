// blockly example: Save and Load JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Save and Load JSON",
  summary: "The workspace is saved as a JSON object, shown live in the side panel, then cleared and loaded back. The saved state holds blocks, variables and positions.",
  section: "Serialization",
  tags: ["serialization.workspaces.save","serialization.workspaces.load","workspace.clear","JSON.stringify"],
  docs: [
    "repo/packages/docs/docs/guides/configure/serialization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
