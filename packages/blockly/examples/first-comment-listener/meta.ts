// blockly example: Stop Listening After the First Match
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stop Listening After the First Match",
  summary: "The docs example: a listener checks for the first block comment and, once it sees it, congratulates the user and calls removeChangeListener so nothing fires again.",
  section: "Events",
  tags: ["addChangeListener","removeChangeListener","BLOCK_CHANGE","element: comment"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
