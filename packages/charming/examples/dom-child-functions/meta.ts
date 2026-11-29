// charming example: Child functions and ancestor data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Child functions and ancestor data',
  summary:
    'Elements inside a data-bound parent can read the parent\'s datum in their own function attributes, and a child slot can itself be a function that returns a node for each datum. A bar chart is built from one <g> per datum: the rect reads the datum through attributes, and the label is a function child.',
  section: 'DOM',
  tags: ['cm.svg', 'data', 'child function', 'ancestor data', 'g'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
