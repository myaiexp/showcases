// blockly example: JavaScript Block Definition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JavaScript Block Definition',
  summary:
    'The same kind of block written in JavaScript: an init function that appends fields and inputs, sets colour, connections and a function tooltip.',
  section: 'Block Definitions',
  tags: ['Blockly.Blocks', 'init', 'appendDummyInput', 'appendField', 'FieldDropdown', 'FieldNumber', 'setTooltip', 'setColour'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-js.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/json-and-js.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-help.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
