// monaco-editor example: A problems panel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A problems panel',
  summary: 'Two owners publish markers on one model. A panel lists getModelMarkers for the model on every onDidChangeMarkers, and removeAllMarkers clears one owner at a time.',
  section: 'Markers',
  tags: ['getModelMarkers', 'onDidChangeMarkers', 'removeAllMarkers', 'IMarker.owner'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
