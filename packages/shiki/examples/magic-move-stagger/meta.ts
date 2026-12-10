// shiki example: Magic Move token stagger ripple
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move token stagger ripple",
  summary:
    'A function is rewritten as an arrow, and each token starts moving a little after the one before it, so the change sweeps across the code like a wave. The stagger is set in milliseconds per token.',
  section: "@shikijs/magic-move",
  tags: ['MagicMoveRenderer', 'stagger'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
