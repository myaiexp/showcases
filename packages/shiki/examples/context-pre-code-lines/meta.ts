// shiki example: this.pre, this.code and this.lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'this.pre, this.code and this.lines',
  summary:
    'The hast context exposes the pre, the code element and the array of line elements to every hook. A root hook uses this.lines to mark the first and last line with arrows, and this.pre and this.code to record how many lines there are.',
  section: 'Transformers',
  tags: ['this.pre', 'this.code', 'this.lines', 'root', 'addClassToHast', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
