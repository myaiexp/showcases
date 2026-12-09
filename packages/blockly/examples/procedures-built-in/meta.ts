// blockly example: Built-in Procedure Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Built-in Procedure Blocks',
  summary:
    'The core define-and-call procedure blocks: a \'greet\' function with a parameter, called twice, and a dynamic Functions category that adds a call block for every definition. Generated JavaScript shows the function and its calls.',
  section: 'Procedures',
  tags: ['procedures_defnoreturn', 'procedures_callnoreturn', 'custom: PROCEDURE', 'workspaceToCode'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/using-procedures.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
