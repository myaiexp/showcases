// charming example: Binding data to SVG elements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Binding data to SVG elements',
  summary:
    'An attribute object with a data array makes one element per datum. A constant attribute value is shared by all the elements, a function is called with the datum, index, data and node. Thirty circles are bound to a list of numbers and the whole svg is rebuilt every frame from fresh data.',
  section: 'DOM',
  tags: ['cm.svg', 'data', 'function attributes', 'constant attributes'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
