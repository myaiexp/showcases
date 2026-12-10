// shiki example: Magic Move machine.reset() versus continuing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move machine.reset() versus continuing",
  summary:
    'Two blocks run the same pair of snippets, one on a machine that remembers its last step and one that calls reset() before each commit. The first glides tokens across, the second fades everything in fresh.',
  section: "@shikijs/magic-move",
  tags: ['createMagicMoveMachine', 'machine.reset', 'machine.commit'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
