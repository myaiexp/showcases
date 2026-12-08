// monaco-editor example: ignoreCase
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ignoreCase',
  summary: 'The same lower case keyword list matches SELECT, select and Select when ignoreCase is on, and only select when it is off.',
  section: 'Monarch',
  tags: ['ignoreCase', '@keywords', 'setMonarchTokensProvider'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
