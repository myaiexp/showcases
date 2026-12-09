// blockly example: Block-Code Generator: Statement Block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Block-Code Generator: Statement Block',
  summary:
    'An if block with a \'not\' checkbox, a condition input and a statement input. The generator negates with the right precedence, wraps the condition when needed and indents the inner statements with statementToCode.',
  section: 'Code Generation',
  tags: ['statementToCode', 'valueToCode', 'Order.LOGICAL_NOT', 'Order.NONE', 'forBlock'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/block-code.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
