// monaco-editor example: Pair programming
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pair programming',
  summary: 'Two remote collaborators edit one Python file at the same time: each has a coloured caret and selection drawn with a decorations collection and a name tag that is a content widget, while their keystrokes arrive as model edits that leave your own cursor and undo history alone.',
  section: 'Highlights',
  tags: ['createDecorationsCollection', 'beforeContentClassName', 'IContentWidget', 'addContentWidget', 'layoutContentWidget', 'applyEdits', 'forceMoveMarkers', 'TrackedRangeStickiness'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
