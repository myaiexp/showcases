// blockly example: Sprite Studio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite Studio',
  summary:
    'Pixel sprites as blocks: each frame is a bitmap field you paint, stacked under a sprite block with a name, speed and colour field. A custom generator turns the stacks into frame lists that animate beside the workspace as you edit, and typed statement checks keep frames inside sprites.',
  section: 'Highlights',
  tags: ['field_bitmap', 'field_colour', 'field_input', 'CodeGenerator', 'scrub_', 'statementToCode', 'previousStatement check', 'getInputTargetBlock', 'setFieldValue', 'addChangeListener'],
  docs: [
    'repo/packages/plugins/field-bitmap/README.md',
    'repo/packages/plugins/field-colour/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/top-level-connections.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/the-basics.mdx',
    'repo/packages/docs/docs/codelabs/custom-generator/generating-a-stack.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/built-in-fields/text-input.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
