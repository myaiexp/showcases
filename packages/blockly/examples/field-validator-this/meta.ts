// blockly example: Validator Context: getSourceBlock
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Validator Context: getSourceBlock',
  summary:
    'A validator reaches its block through the field: choosing a mood recolours the whole block with getSourceBlock().setColour. The bound-method variant is shown on a second block.',
  section: 'Fields',
  tags: ['getSourceBlock', 'setValidator', 'bind', 'setColour'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/validators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
