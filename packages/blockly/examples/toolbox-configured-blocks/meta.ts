// blockly example: Collapsed and Commented Toolbox Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Collapsed and Commented Toolbox Blocks",
  summary: "Anything a workspace block can hold works in a toolbox block, because toolboxes reuse the serialization code: this one has an icon comment, a collapsed block and a disabled one.",
  section: "Toolbox",
  tags: ["icons.comment","collapsed","disabled","serialization"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/preset.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
