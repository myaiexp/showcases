// melonjs example: KEYDOWN event: a press that polling cannot miss
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KEYDOWN event: a press that polling cannot miss',
  summary:
    'event.KEYDOWN fires for every key, bound or not, with the bound action or undefined. It is the right tool for a press-any-key splash, because a press between two frames is invisible to isKeyPressed.',
  section: 'Input',
  tags: ['event.KEYDOWN', 'event.on', 'event.off', 'input.bindKey', 'input.triggerKeyEvent'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
