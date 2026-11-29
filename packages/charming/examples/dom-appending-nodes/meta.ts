// charming example: Appending nodes and arrays, falsy skipped
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Appending nodes and arrays, falsy skipped',
  summary:
    'An interpolated child can be a node, an array of nodes, or nested arrays, and null, false, 0 and undefined are skipped. A list is rebuilt with items switched on and off by `condition && node`; an SVG badge made with cm.svg is dropped into the HTML as a node too.',
  section: 'DOM',
  tags: ['cm.html', 'cm.svg', 'nodes', 'arrays', 'falsy values'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
