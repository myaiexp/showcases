// blockly example: Validator Return Values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Validator Return Values',
  summary:
    'Three text fields whose validators return a changed string, null and nothing. Modified values replace the input, null rejects it, and an undefined return just observes.',
  section: 'Fields',
  tags: ['setValidator', 'validator return value', 'null', 'undefined'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/validators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
