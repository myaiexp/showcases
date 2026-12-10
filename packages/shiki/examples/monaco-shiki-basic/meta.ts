// shiki example: A Monaco editor highlighted by Shiki
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Monaco editor highlighted by Shiki",
  summary:
    'A Python function types itself into a Monaco editor, and every colour comes from Shiki\'s grammar and theme rather than Monaco\'s own tokenizer. shikiToMonaco is the one call that connects them.',
  section: "@shikijs/monaco",
  tags: ['shikiToMonaco', 'monaco.editor.create', 'createHighlighter', 'monaco.languages.register'],
  docs: [
    'repo/docs/packages/monaco.md',
    'repo/packages/monaco/src/index.ts',
    'repo/packages/monaco/src/tokenizer.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
