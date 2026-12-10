// phaser example: Input: topOnly and Overlap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: topOnly and Overlap',
  summary:
    'With the default topOnly, only the top-most of overlapping interactive objects gets a click. Switching input.topOnly off lets every object under the pointer react. A timer toggles the setting.',
  section: 'Input',
  tags: ['input.topOnly', 'setTopOnly', 'setInteractive', 'gameobjectdown'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
