// shiki example: enforce: pre, post and normal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'enforce: pre, post and normal',
  summary:
    'Three transformers each append their own name to the pre element classes. Transformers with enforce pre run before normal ones and enforce post after them, whatever their position in the array, so the order of the class list shows who ran when.',
  section: 'Transformers',
  tags: ['enforce', 'transformers', 'addClassToHast', 'pre'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
