// blockly example: Custom Language Generator: JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Language Generator: JSON',
  summary:
    'A language generator of your own, as in the docs\' codelab: a new CodeGenerator(\'JSON\') with block generators for member and object blocks plus a few built-in value blocks, and a scrub_ override that joins stacked members with commas.',
  section: 'Code Generation',
  tags: ['CodeGenerator', 'forBlock', 'scrub_', 'statementToCode', 'valueToCode', 'prefixLines', 'INDENT'],
  docs: [
    'repo/packages/docs/docs/codelabs/custom-generator/the-basics.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/value-block-generators.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/member-block-generator.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/object-block-generator.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/array-block-generator.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/generating-a-stack.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/overview.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
