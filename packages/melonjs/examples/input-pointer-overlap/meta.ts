// melonjs example: Overlapping regions: the topmost is asked first, return false consumes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Overlapping regions: the topmost is asked first, return false consumes',
  summary:
    'Two blocks overlap and both listen for pointerdown. The dispatcher asks the one drawn on top first, and only a handler that returns false stops the walk. The toggle switches that return value.',
  section: 'Input',
  tags: ['input.registerPointerEvent', 'pointerdown', 'return false', 'addChild z', 'isKinematic'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
