// shiki example: Magic Move enhanceMatching of moved names
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move enhanceMatching of moved names",
  summary:
    'A function is rewritten with async and a guard, and the same code runs in two blocks, enhanceMatching off and on. With it on, a word the text diff left unpaired, such as config, still glides to its new place.',
  section: "@shikijs/magic-move",
  tags: ['createMagicMoveMachine', 'enhanceMatching'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
