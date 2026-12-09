// blockly example: Number Field Validator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Number Field Validator',
  summary:
    'A local validator on a number field that rounds to the next even number and mirrors the value into a second field. Validators run on user edits and setValue, and their return value becomes the new value.',
  section: 'Fields',
  tags: ['FieldNumber', 'setValidator', 'validator return value', 'Extensions.register'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/number.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/validators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
