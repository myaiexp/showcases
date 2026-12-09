// blockly example: Operator Precedence and Parentheses
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Operator Precedence and Parentheses',
  summary:
    'One \'negate then add 2\' block generated three ways: always wrapping (ATOMIC in, NONE out), with the right strengths (UNARY_NEGATION in, ADDITION out) and with a wrong one. Put a sum inside it to see where parentheses appear.',
  section: 'Code Generation',
  tags: ['Order', 'Order.ATOMIC', 'Order.NONE', 'Order.UNARY_NEGATION', 'Order.ADDITION', 'valueToCode'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/operator-precedence.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/block-code.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
