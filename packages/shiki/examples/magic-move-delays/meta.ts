// shiki example: Magic Move leave, move and enter delays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move leave, move and enter delays",
  summary:
    'Tokens that disappear leave first, survivors then slide, and new tokens fade in last, with the three delay ratios as sliders. Pulling the phases apart shows what Magic Move does at each moment of an animation.',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'delayLeave', 'delayMove', 'delayEnter', 'duration'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
