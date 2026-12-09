// blockly example: Save and Append One Block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Save and Append One Block",
  summary: "A single block is saved to JSON and appended again as a copy, children and all. The side panel shows the block's JSON.",
  section: "Serialization",
  tags: ["serialization.blocks.save","serialization.blocks.append","BlockSvg"],
  docs: [
    "repo/packages/docs/docs/guides/configure/serialization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
