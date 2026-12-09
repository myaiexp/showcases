// blockly example: Text Input Field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text Input Field',
  summary:
    'Text input fields with spellcheck on and off, and a validator that strips spaces and lowercases a handle. The generator quotes the value.',
  section: 'Fields',
  tags: ['field_input', 'FieldTextInput', 'spellcheck', 'setSpellcheck', 'quote_'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/text-input.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
