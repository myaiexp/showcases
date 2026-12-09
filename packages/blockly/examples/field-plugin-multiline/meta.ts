// blockly example: Multiline Text Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multiline Text Field Plugin',
  summary:
    'FieldMultilineInput from @blockly/field-multilineinput: a text field that keeps newlines, shows up to maxLines before scrolling and uses multiline_quote_ in the generator.',
  section: 'Field Plugins',
  tags: ['registerFieldMultilineInput', 'field_multilinetext', 'maxLines', 'spellcheck', 'enterCommits', 'multiline_quote_'],
  docs: [
    'repo/packages/plugins/field-multilineinput/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
