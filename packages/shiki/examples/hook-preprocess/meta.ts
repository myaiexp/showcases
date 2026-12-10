// shiki example: preprocess rewrites the source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'preprocess rewrites the source',
  summary:
    'The preprocess hook gets the raw code before it is tokenized and may return a different string. Here it turns var into const and tabs into two spaces, and the card flips it on and off so you see the highlighted result change.',
  section: 'Transformers',
  tags: ['preprocess', 'transformers', 'codeToHtml'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
