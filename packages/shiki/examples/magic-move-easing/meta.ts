// shiki example: Magic Move easing curves side by side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move easing curves side by side",
  summary:
    'Two code blocks run the same reorder with different timing functions, a plain linear one beside an overshooting cubic-bezier. A select swaps the right block through other curves, including steps().',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'easing'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
