// monaco-editor example: A live linter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A live linter',
  summary: 'A small linter written in the example checks line length, trailing whitespace and TODO notes on every change and publishes the results with setModelMarkers, so the squiggles follow the text as you type.',
  section: 'Markers',
  tags: ['setModelMarkers', 'onDidChangeContent', 'IMarkerData', 'source', 'rulers'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
