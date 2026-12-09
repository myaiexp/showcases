// blockly example: Listen to Every Event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Listen to Every Event",
  summary: "A change listener prints each event type and the block it concerns. Drag, edit a field, delete or create blocks; the card makes those changes itself.",
  section: "Events",
  tags: ["addChangeListener","Events.Abstract","event.type","isUiEvent","blockId"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
