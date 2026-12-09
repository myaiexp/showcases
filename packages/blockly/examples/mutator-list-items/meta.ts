// blockly example: Mutator UI: Compose and Decompose
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mutator UI: Compose and Decompose',
  summary:
    'A shopping-list block with the default mutator bubble: decompose explodes it into item sub-blocks, compose rebuilds the inputs, and saveConnections keeps the children attached.',
  section: 'Mutators',
  tags: ['Extensions.registerMutator', 'decompose', 'compose', 'saveConnections', 'saveExtraState', 'loadExtraState', 'MutatorIcon', 'IconType.MUTATOR'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/mutators.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/the-basics.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/create-the-mutator.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/update-shape.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
