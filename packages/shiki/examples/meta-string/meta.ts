// shiki example: Meta string from the code fence
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Meta string from the code fence',
  summary:
    'Integrations pass the text after a code fence language as meta.__raw, and a transformer reads it with this.options.meta. This one turns title=, {line ranges} and showLineNumbers into a title bar, highlighted lines and line numbers; in the full view you can type the meta string yourself.',
  section: 'Transformers',
  tags: ['meta', '__raw', 'this.options.meta', 'line', 'pre', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
