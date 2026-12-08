// monaco-editor example: Inline diff
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inline diff',
  summary: 'With renderSideBySide set to false the diff editor shows one column, each removed line in red above the line that replaced it; the toggle switches to two columns and back.',
  section: 'Diff editor',
  tags: ['renderSideBySide', 'updateOptions', 'createDiffEditor'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
