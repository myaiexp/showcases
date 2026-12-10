// shiki example: Magic Move inside a scaled parent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move inside a scaled parent",
  summary:
    'Two blocks sit inside a parent shrunk with a CSS transform, and only the one told about the scale moves its tokens along straight lines. Needed whenever the code is shown on a scaled slide.',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'globalScale'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
