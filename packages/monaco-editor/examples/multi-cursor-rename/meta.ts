// monaco-editor example: Multi-cursor rename
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multi-cursor rename',
  summary: 'A word gets a cursor, Ctrl+D adds each next match until five are selected, and one stream of typing renames them all at once; then setSelections puts cursors at three line ends to append the same comment.',
  section: 'Highlights',
  tags: ['editor.action.addSelectionToNextFindMatch', 'setSelections', 'getSelections', 'onDidChangeCursorSelection', 'multiCursorModifier'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
