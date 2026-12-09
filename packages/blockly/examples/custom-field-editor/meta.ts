// blockly example: Custom Field: Popup Editor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Field: Popup Editor',
  summary:
    'A time-slot field whose editor is a grid of buttons in the DropDownDiv. showEditor_ builds the HTML, shows it next to the field and cleans its listeners on close.',
  section: 'Custom Fields',
  tags: ['DropDownDiv.getContentDiv', 'DropDownDiv.showPositionedByField', 'DropDownDiv.setColour', 'showEditor_', 'Blockly.Field'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/creating.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
