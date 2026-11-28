// g2 example: Logging a transform chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Logging a transform chain",
  summary:
    'The log transform prints the rows that reach it (here after slice) to the browser console and passes them on unchanged, a debugging aid inside a transform chain.',
  section: "Data",
  tags: ['data', 'transform', 'log', 'slice', 'filter'],
  docs: [
    'repo/site/docs/manual/core/data/log.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
