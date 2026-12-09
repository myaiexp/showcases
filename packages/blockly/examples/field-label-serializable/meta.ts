// blockly example: Serializable Label Field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Serializable Label Field',
  summary:
    'A label that code changes at runtime and that still saves to JSON, unlike a plain label. A live counter block shows its text in the saved workspace state.',
  section: 'Fields',
  tags: ['field_label_serializable', 'FieldLabelSerializable', 'setValue', 'serialization.workspaces.save'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/label-serializable.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/label.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
