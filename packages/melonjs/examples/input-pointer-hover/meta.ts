// melonjs example: Hover: pointerenter, pointerleave and pointermove on regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hover: pointerenter, pointerleave and pointermove on regions',
  summary:
    'A grid of tiles reacts to the pointer entering and leaving each one, and the one under the pointer reports its movement. Handlers are registered on the region itself, not the canvas.',
  section: 'Input',
  tags: ['input.registerPointerEvent', 'pointerenter', 'pointerleave', 'pointermove', 'Sprite.setTint'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
