// shiki example: Code that morphs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Code that morphs',
  summary:
    'A loop is refactored into a typed reduce() in four steps, and every keyword, name and bracket glides from where it was to where it lands. Magic Move diffs the highlighted tokens of each version, so slide decks and tutorials can animate code instead of cutting between snapshots.',
  section: 'Highlights',
  tags: ['@shikijs/magic-move', 'createMagicMoveMachine', 'codeToKeyedTokens', 'MagicMoveRenderer', 'duration', 'stagger', 'lineNumbers'],
  docs: [
    'repo/docs/packages/magic-move.md',
    'repo/packages/magic-move/src/core.ts',
    'repo/packages/magic-move/src/renderer.ts',
    'repo/packages/magic-move/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
