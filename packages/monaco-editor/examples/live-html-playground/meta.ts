// monaco-editor example: Live HTML playground
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live HTML playground',
  summary: 'An HTML, a CSS and a JavaScript model share one editor as tabs, each with its own language service and view state, and a sandboxed iframe renders all three a moment after every edit.',
  section: 'Highlights',
  tags: ['createModel', 'setModel', 'saveViewState', 'restoreViewState', 'onDidChangeContent', 'colorDecorators'],
  docs: ['repo/README.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
