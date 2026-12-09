// blockly example: Label Fields
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Label Fields',
  summary:
    'Static text on blocks: plain message text becomes labels, and an explicit field_label can take a CSS class. Labels are not editable and are not saved.',
  section: 'Fields',
  tags: ['field_label', 'FieldLabel', 'class', 'appendField'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/label.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
