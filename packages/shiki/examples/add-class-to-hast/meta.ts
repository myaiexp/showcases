// shiki example: this.addClassToHast
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'this.addClassToHast',
  summary:
    'addClassToHast on the transformer context appends a class to any hast element and accepts one string, a space-separated string or an array. The line hook uses it on lines that mention TODO, debugger or fetch, and each line prints the class list it ended up with.',
  section: 'Transformers',
  tags: ['addClassToHast', 'line', 'transformers', 'class'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
