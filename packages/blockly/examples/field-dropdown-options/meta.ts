// blockly example: Dropdown Options and Separators
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dropdown Options and Separators',
  summary:
    'Dropdown fields from [label, key] pairs, with a separator line between groups. The code uses the language-neutral key, not the label shown on the block.',
  section: 'Fields',
  tags: ['field_dropdown', 'FieldDropdown', 'options', 'separator', 'getFieldValue', 'getText'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/dropdown.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/overview.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
