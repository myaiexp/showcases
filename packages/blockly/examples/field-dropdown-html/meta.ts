// blockly example: HTML Dropdown Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'HTML Dropdown Options',
  summary:
    'Dropdown options built from DOM elements, each a coloured swatch with a caption. The title attribute becomes the text shown on the block when the option is selected.',
  section: 'Fields',
  tags: ['FieldDropdown', 'HTMLElement options', 'setOptions', 'Extensions.register'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/dropdown.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/extensions.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
