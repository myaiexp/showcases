// monaco-editor example: Moved code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Moved code',
  summary: 'A function moved below another and one of its lines changed. With experimental.showMoves the diff editor links the two places as a move; without it, the block reads as deleted at the top and added at the bottom.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'experimental.showMoves', 'diffAlgorithm', 'updateOptions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
