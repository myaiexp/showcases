// shiki example: Magic Move from precompiled JSON steps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move from precompiled JSON steps",
  summary:
    'Steps are tokenised once and turned into a JSON string, then the highlighter is disposed and the animation plays from the parsed text alone. This is how a deck ships Magic Move without bundling Shiki.',
  section: "@shikijs/magic-move",
  tags: ['machine.commit', 'KeyedTokensInfo', 'MagicMoveRenderer', 'JSON'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
