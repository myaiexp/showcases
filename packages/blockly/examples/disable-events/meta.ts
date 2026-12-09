// blockly example: Disable Events Temporarily
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Disable Events Temporarily",
  summary: "Blocks made while events are disabled never reach the change listener. The listener counts events; a quiet add and a normal add differ by exactly that.",
  section: "Events",
  tags: ["Events.disable","Events.enable","BLOCK_CREATE"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
