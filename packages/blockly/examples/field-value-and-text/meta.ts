// blockly example: Field Value vs Text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Field Value vs Text',
  summary:
    'The same block read three ways: getFieldValue (the stored value), getField().getText() (what is shown) and the serialized JSON. Dropdown, number and checkbox fields differ in each.',
  section: 'Fields',
  tags: ['getFieldValue', 'getValue', 'getText', 'getField', 'serialization.blocks.save'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/anatomy-of-a-field.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/overview.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
