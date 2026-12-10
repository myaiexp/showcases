// shiki example: Magic Move diffCleanup threshold
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move diffCleanup threshold",
  summary:
    'The same three-line rewrite runs through the plain diff and through a custom diffCleanup that discards short matches. Fewer stray fragments get pulled across lines, so the animation reads cleaner.',
  section: "@shikijs/magic-move",
  tags: ['createMagicMoveMachine', 'diffCleanup', 'findTextMatches'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
