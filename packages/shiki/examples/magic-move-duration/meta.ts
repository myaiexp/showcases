// shiki example: Magic Move duration slider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move duration slider",
  summary:
    'Two versions of an object swap their lines, and a slider sets how many milliseconds every token takes to glide. The renderer reads its options on each render, so the speed can change between steps.',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'duration', 'options'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
