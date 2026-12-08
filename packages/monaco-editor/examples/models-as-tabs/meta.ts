// monaco-editor example: Models as tabs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Models as tabs',
  summary: 'Three models, an HTML, a CSS and a JavaScript file, shown one at a time in a single editor. saveViewState and restoreViewState keep each file\'s cursor and scroll as you switch, and the language comes from each URI\'s extension.',
  section: 'Concepts',
  tags: ['createModel', 'Uri.parse', 'setModel', 'saveViewState', 'restoreViewState', 'getLanguageId'],
  docs: ['repo/README.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
