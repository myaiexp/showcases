// blockly example: Block State Attributes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block State Attributes",
  summary: "The attributes any block can have are part of its saved state: position, collapsed, disabled reasons, inline, deletable, movable, editable and a free data string.",
  section: "Serialization",
  tags: ["collapsed","disabledReasons","inline","deletable","movable","editable","data"],
  docs: [
    "repo/packages/docs/docs/guides/configure/serialization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
