// phaser example: Input: Key Events and Combos
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Key Events and Combos',
  summary:
    'A row of keys lights up on keydown and dims on keyup through input.keyboard events, and createCombo watches for the word PHASER, flashing a banner when the sequence matches.',
  section: 'Input',
  tags: ['keyboard.on keydown', 'keyup', 'createCombo', 'keycombomatch', 'addKeys'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
