// blockly example: Dynamic Dropdown Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dynamic Dropdown Options',
  summary:
    'A dropdown that takes a function instead of a list: each time it opens it rebuilds its options, here the next seven weekdays. setOptions can also swap the list from code.',
  section: 'Fields',
  tags: ['FieldDropdown', 'menu generator function', 'setOptions', 'getOptions'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/dropdown.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
