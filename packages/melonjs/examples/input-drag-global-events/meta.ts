// melonjs example: Dragging with POINTERMOVE and POINTERUP: it keeps going off the region
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dragging with POINTERMOVE and POINTERUP: it keeps going off the region',
  summary:
    'A handle starts a drag on its own pointerdown, then follows the pointer and ends on the global POINTERMOVE, POINTERUP and POINTERCANCEL events. The drag survives leaving the handle, and even the canvas.',
  section: 'Input',
  tags: ['input.registerPointerEvent', 'event.POINTERMOVE', 'event.POINTERUP', 'event.POINTERCANCEL', 'pointer.gameScreenX'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
