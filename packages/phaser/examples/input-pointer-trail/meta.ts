// phaser example: Input: Pointer Position and Velocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Pointer Position and Velocity',
  summary:
    'pointermove feeds a ribbon of dots at the pointer, sized by pointer.velocity, and a readout lists x, y, the distance from the press and whether the button is down.',
  section: 'Input',
  tags: ['pointermove', 'pointer.velocity', 'pointer.getDistance', 'pointer.isDown', 'pointerdown'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
