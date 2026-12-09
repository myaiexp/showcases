// blockly example: Checkbox Field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Checkbox Field',
  summary:
    'A checkbox field on a smart-lamp block. The field\'s value is the string TRUE or FALSE; the generator turns it into a boolean.',
  section: 'Fields',
  tags: ['field_checkbox', 'FieldCheckbox', 'checked', 'getFieldValue'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/checkbox.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
