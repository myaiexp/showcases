// blockly example: Mutator Without a Bubble: Plus and Minus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mutator Without a Bubble: Plus and Minus',
  summary:
    'A mutator that has only the serialization hooks and brings its own UI: plus and minus image fields on the block add and remove inputs. The saved extraState and the generated code update as it grows.',
  section: 'Mutators',
  tags: ['Extensions.registerMutator', 'saveExtraState', 'loadExtraState', 'FieldImage', 'updateShape_', 'insertFieldAt'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/mutators.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/the-basics.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/custom-ui.mdx',
    'repo/packages/docs/docs/codelabs/custom-mutator/event-handling.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
