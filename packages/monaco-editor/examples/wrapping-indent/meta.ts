// monaco-editor example: Wrapping indent and indicator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Wrapping indent and indicator",
  summary: "wrappingIndent decides how wrapped rows are indented, and wordWrapIndicator (new in 0.57) toggles the marker at the start of wrapped rows.",
  section: "Editor options",
  tags: ['wrappingIndent', 'wordWrapIndicator', 'wordWrap', 'updateOptions'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
