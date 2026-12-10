// phaser example: Input: Cursor Keys Movement
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Cursor Keys Movement',
  summary:
    'createCursorKeys polled in update() moves a ship, and JustDown on the space key fires a bolt once per press. Cards send the same keyboard events to the game so the real key handling runs.',
  section: 'Input',
  tags: ['keyboard.createCursorKeys', 'isDown', 'JustDown', 'addKey'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
