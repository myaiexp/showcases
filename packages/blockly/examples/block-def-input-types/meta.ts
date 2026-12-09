// blockly example: Input Types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input Types',
  summary:
    'One order-form block that uses every input kind: a dummy row, value inputs with different alignments, an end-of-row input and a statement input. Generated code reads the inputs by name.',
  section: 'Block Definitions',
  tags: ['appendDummyInput', 'appendValueInput', 'appendStatementInput', 'appendEndRowInput', 'setAlign', 'Blockly.inputs.Align', 'getInputTargetBlock'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-anatomy.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-js.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
