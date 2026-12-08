// monaco-editor example: Step through problems
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Step through problems',
  summary: 'Three markers, one with a code, a source and related information. editor.action.marker.next and .prev, the F8 actions, open an inline peek under each problem in turn.',
  section: 'Markers',
  tags: ['editor.action.marker.next', 'editor.action.marker.prev', 'relatedInformation', 'IMarkerData.code', 'source'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
