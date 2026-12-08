// monaco-editor example: Side by side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Side by side',
  summary: 'Two models in one diff editor: the original on the left, the modified on the right, with removed and added lines and the changed characters inside them highlighted.',
  section: 'Diff editor',
  tags: ['monaco.editor.createDiffEditor', 'setModel', 'IDiffEditorModel', 'useInlineViewWhenSpaceIsLimited'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
