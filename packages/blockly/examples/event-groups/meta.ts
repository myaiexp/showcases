// blockly example: Event Groups and Undo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Event Groups and Undo",
  summary: "Three blocks are created inside one event group, so a single undo removes all three. The second button creates them without a group, and each needs its own undo.",
  section: "Events",
  tags: ["Events.setGroup","Events.getGroup","undo","redo"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
