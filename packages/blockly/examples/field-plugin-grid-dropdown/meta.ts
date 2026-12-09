// blockly example: Grid Dropdown Field Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grid Dropdown Field Plugin',
  summary:
    'FieldGridDropdown: a dropdown whose options are laid out in a grid. Here a 4-column emoji picker and a 2-column picker with its own colours. The value is the key, exactly as with FieldDropdown.',
  section: 'Field Plugins',
  tags: ['FieldGridDropdown', 'field_grid_dropdown', 'columns', 'primaryColour', 'borderColour', 'options'],
  docs: [
    'repo/packages/plugins/field-grid-dropdown/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/dropdown.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
