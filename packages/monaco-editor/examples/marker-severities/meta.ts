// monaco-editor example: Marker severities
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Marker severities',
  summary: 'setModelMarkers puts four markers on a model under one owner: an Error, a Warning, an Info and a Hint, each drawn in its own style, with its message on hover.',
  section: 'Markers',
  tags: ['monaco.editor.setModelMarkers', 'IMarkerData', 'MarkerSeverity', 'editor.action.showHover'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
