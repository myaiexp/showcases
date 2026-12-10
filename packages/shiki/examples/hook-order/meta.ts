// shiki example: Every hook, in order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Every hook, in order',
  summary:
    'A transformer that logs each of its hooks as Shiki runs it, shown as a row of chips lit one after another. Repeated span and line calls are folded into counts, so you can see that preprocess and tokens come first, tokens are turned into spans and lines, and postprocess comes last.',
  section: 'Transformers',
  tags: ['transformers', 'preprocess', 'tokens', 'span', 'line', 'code', 'pre', 'root', 'postprocess'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
