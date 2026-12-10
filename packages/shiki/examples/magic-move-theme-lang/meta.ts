// shiki example: Magic Move across themes and languages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Magic Move across themes and languages",
  summary:
    'One function is shown in a dark theme, a light theme, as Python, then in a second dark theme. The same code recolours in place, and the language change keeps only the tokens that still match.',
  section: "@shikijs/magic-move",
  tags: ['codeToKeyedTokens', 'theme', 'lang', 'MagicMoveRenderer'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
