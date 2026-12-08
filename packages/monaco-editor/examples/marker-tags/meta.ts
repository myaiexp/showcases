// monaco-editor example: Unnecessary and deprecated
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Unnecessary and deprecated',
  summary: 'Two Hint markers with tags: MarkerTag.Unnecessary fades an unused import, and MarkerTag.Deprecated strikes through a deprecated call, without any squiggle.',
  section: 'Markers',
  tags: ['MarkerTag.Unnecessary', 'MarkerTag.Deprecated', 'setModelMarkers', 'MarkerSeverity.Hint'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
