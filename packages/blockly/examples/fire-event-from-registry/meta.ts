// blockly example: Fire an Event from the Registry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fire an Event from the Registry",
  summary: "Events are registrable, so code that fires one looks the class up with Events.get. This example fires a BlockChange for a comment-less field edit and logs the event JSON.",
  section: "Events",
  tags: ["Events.get","Events.fire","BLOCK_CHANGE","toJson"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
