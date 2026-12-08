// melonjs example: Pointer events on a region: pointerdown, pointerup and isKinematic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer events on a region: pointerdown, pointerup and isKinematic',
  summary:
    'Three buttons register pointerdown and pointerup handlers. Sprites are kinematic by default and are skipped by the pointer dispatcher, so each sets isKinematic to false first.',
  section: 'Input',
  tags: ['input.registerPointerEvent', 'input.releasePointerEvent', 'isKinematic', 'Sprite'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
