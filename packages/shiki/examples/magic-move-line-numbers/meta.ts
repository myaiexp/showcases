// shiki example: Magic Move line numbers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move line numbers",
  summary:
    'Lines are added and removed in a Python function with a line-number gutter, and the numbers animate as tokens too. A toggle turns the gutter on and off between commits.',
  section: "@shikijs/magic-move",
  tags: ['createMagicMoveMachine', 'lineNumbers', 'machine.commit'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
