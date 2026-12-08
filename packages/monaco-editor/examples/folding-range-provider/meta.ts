// monaco-editor example: Your own folding ranges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your own folding ranges',
  summary: 'A folding range provider makes every == heading == section foldable from its heading to the line before the next.',
  section: 'Language providers',
  tags: ['monaco.languages.registerFoldingRangeProvider', 'FoldingRange', 'FoldingRangeKind', 'editor.foldAll'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
