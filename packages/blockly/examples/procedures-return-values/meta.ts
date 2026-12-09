// blockly example: Procedures That Return a Value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedures That Return a Value',
  summary:
    'A \'circle area\' function built from define-with-return and call-with-return blocks, used inside an expression. The generator hoists the function above the main code and the value block calls it.',
  section: 'Procedures',
  tags: ['procedures_defreturn', 'procedures_callreturn', 'extraState.params', 'workspaceToCode'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/using-procedures.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
