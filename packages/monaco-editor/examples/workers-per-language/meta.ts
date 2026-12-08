// monaco-editor example: A worker per language
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A worker per language',
  summary: 'Four small editors, JSON, CSS, HTML and TypeScript, in a window of their own. A wrapper around MonacoEnvironment.getWorker logs the label each language service asks for as it starts its web worker.',
  section: 'Concepts',
  tags: ['MonacoEnvironment', 'getWorker', 'createModel'],
  docs: ['repo/docs/integrate-esm.md', 'repo/README.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
