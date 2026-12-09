// blockly example: Custom Language: Pseudocode With scrub_ and finish
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Language: Pseudocode With scrub_ and finish',
  summary:
    'A made-up Pseudo language with tab indentation, comments from block comments added in scrub_, and an init/finish pair that adds a header and a footer. Standard if and print blocks get generators of their own.',
  section: 'Code Generation',
  tags: ['CodeGenerator', 'INDENT', 'scrub_', 'init', 'finish', 'commentPrefix', 'getCommentText', 'prefixLines'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/overview.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/generating-a-stack.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/setup.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
