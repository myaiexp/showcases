// melonjs example: Locked keys: one press per keydown, not one per frame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Locked keys: one press per keydown, not one per frame',
  summary:
    'Two actions are bound to the same pattern of presses: jump is locked and counts once per press, fire is not and counts every frame it is held. Hold Space or X, or let the cards press them.',
  section: 'Input',
  tags: ['input.bindKey', 'lock', 'input.isKeyPressed', 'event.GAME_UPDATE'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
