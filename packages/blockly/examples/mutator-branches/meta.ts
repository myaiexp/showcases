// blockly example: Mutator With Two Item Types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mutator With Two Item Types',
  summary:
    'A traffic-light rule block with an if, any number of else-if branches and an optional else, edited through the mutator bubble. Compose counts the two item types, and the generator walks the resulting inputs.',
  section: 'Mutators',
  tags: ['registerMutator', 'decompose', 'compose', 'saveConnections', 'elseIfCount', 'hasElse', 'statementToCode'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/mutators.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/the-basics.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/code-generation.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
