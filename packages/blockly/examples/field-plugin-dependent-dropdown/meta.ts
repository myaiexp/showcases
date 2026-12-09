// blockly example: Dependent Dropdown Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dependent Dropdown Field Plugin',
  summary:
    'A child dropdown whose options follow its parent\'s value, from @blockly/field-dependent-dropdown: pick a category and the animal list changes, with default options when the parent has no mapping. Undo and saves keep the options in step.',
  section: 'Field Plugins',
  tags: ['FieldDependentDropdown', 'field_dependent_dropdown', 'parentName', 'optionMapping', 'defaultOptions'],
  docs: [
    'repo/packages/plugins/field-dependent-dropdown/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
