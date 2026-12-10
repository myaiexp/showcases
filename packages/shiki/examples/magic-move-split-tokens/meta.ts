// shiki example: Magic Move splitTokens at diff edges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move splitTokens at diff edges",
  summary:
    'A variable renamed from user to userList is shown twice, with splitTokens off and on. With it on, the shared prefix stays where it is and only the new tail fades in.',
  section: "@shikijs/magic-move",
  tags: ['createMagicMoveMachine', 'splitTokens'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
