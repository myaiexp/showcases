// melonjs example: Draggable and DropTarget: drag a crate into a slot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Draggable and DropTarget: drag a crate into a slot',
  summary:
    'Draggable and DropTarget wire the pointer events and DRAGEND for you. Crates are Draggable subclasses with their own draw, and a DropTarget subclass snaps whichever crate it receives into its slot.',
  section: 'Input',
  tags: ['Draggable', 'DropTarget', 'drop', 'event.DRAGEND', 'Renderable.draw'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
