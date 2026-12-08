// melonjs example: bindPointer: a mouse click as a bound key
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'bindPointer: a mouse click as a bound key',
  summary:
    'bindPointer makes the left mouse button press a bound key, so the same fire action answers to the X key and to a click. The ship polls isKeyPressed and spawns a bolt per press.',
  section: 'Input',
  tags: ['input.bindPointer', 'input.bindKey', 'input.isKeyPressed', 'input.triggerKeyEvent'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
