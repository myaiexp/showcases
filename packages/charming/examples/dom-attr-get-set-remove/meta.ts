// charming example: cm.attr: get, set and remove
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'cm.attr: get, set and remove',
  summary:
    'cm.attr(node, key) reads an attribute or style, cm.attr(node, key, value) sets it, a null value removes it, and an "on" key adds or removes a listener. A box is stepped through each call in turn, with the call and its result listed beside it.',
  section: 'DOM',
  tags: ['cm.attr', 'get', 'set', 'remove', 'null', 'event listener', 'style-'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
