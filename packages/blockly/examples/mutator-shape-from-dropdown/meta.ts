// blockly example: Changing Shape Without a Mutator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Changing Shape Without a Mutator',
  summary:
    'A \'when\' block whose inputs change with a dropdown, done with a field validator instead of a mutator because the dropdown value is already serialized. The saved JSON has no extraState.',
  section: 'Mutators',
  tags: ['setValidator', 'removeInput', 'appendValueInput', 'serialization.blocks.save', 'extraState'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/mutators.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/validators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
