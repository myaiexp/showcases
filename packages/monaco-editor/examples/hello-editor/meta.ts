// monaco-editor example: Hello, editor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hello, editor',
  summary: 'The smallest editor: import monaco, call monaco.editor.create on a div with a value and a language, and type into it.',
  section: 'Concepts',
  tags: ['monaco.editor.create', 'value', 'language', 'automaticLayout'],
  docs: ['repo/README.md', 'repo/docs/integrate-esm.md', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
