// phaser example: Filters: Wipe and Reveal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Wipe and Reveal',
  summary:
    'A camera wipe filter sweeps across the scene as its progress tweens from 0 to 1. The direction switches between left-to-right and top-to-bottom each pass.',
  section: 'Filters',
  tags: ['addWipe', 'progress', 'setLeftToRight', 'setTopToBottom', 'setRevealEffect'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
