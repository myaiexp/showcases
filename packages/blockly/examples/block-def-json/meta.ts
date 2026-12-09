// blockly example: JSON Block Definition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JSON Block Definition',
  summary:
    'A custom \'add ingredient\' block described entirely as JSON: message, typed args, colour, connections and tooltip. Edit the amounts and the generated call follows.',
  section: 'Block Definitions',
  tags: ['defineBlocksWithJsonArray', 'message0', 'args0', 'field_number', 'field_dropdown', 'previousStatement', 'nextStatement', 'tooltip'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/json-and-js.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-anatomy.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
