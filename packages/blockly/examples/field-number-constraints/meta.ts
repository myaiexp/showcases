// blockly example: Number Field Constraints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Number Field Constraints',
  summary:
    'Three number fields with a min, a max and a precision. Typing 7 into a field with precision 5 snaps to 5, and values outside the range clamp.',
  section: 'Fields',
  tags: ['field_number', 'FieldNumber', 'min', 'max', 'precision', 'setConstraints', 'setMin', 'setMax', 'setPrecision'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/number.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
