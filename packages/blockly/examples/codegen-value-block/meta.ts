// blockly example: Block-Code Generator: Value Block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Block-Code Generator: Value Block',
  summary:
    'A comparison block with a value input, an operator dropdown and a number field. Its generator reads the field, asks valueToCode for the left side with the right precedence and returns [code, Order].',
  section: 'Code Generation',
  tags: ['forBlock', 'valueToCode', 'getFieldValue', 'Order.EQUALITY', 'Order.RELATIONAL', 'javascriptGenerator'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/block-code.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
