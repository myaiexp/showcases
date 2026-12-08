// monaco-editor example: inherit: false versus inherit: true
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'inherit: false versus inherit: true',
  summary: 'The same single keyword rule defined with and without the base theme\'s token rules underneath: toggle inherit and everything else gains or loses its colour.',
  section: 'Themes',
  tags: ['monaco.editor.defineTheme', 'inherit', 'base', 'rules'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
