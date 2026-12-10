// shiki example: Magic Move animating the container
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move animating the container",
  summary:
    'Switching from one short line in a dark theme to four lines in a light one makes the block grow and recolour as it goes. Two toggles turn off the container\'s size animation and its colour copying.',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'animateContainer', 'containerStyle', 'KeyedTokensInfo'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
