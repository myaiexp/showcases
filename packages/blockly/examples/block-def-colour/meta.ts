// blockly example: Block Colour and Style
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Block Colour and Style',
  summary:
    'Blocks coloured three ways: a hue number, a hex string and a named theme block style. A mood-lamp block sweeps its hue with setColour.',
  section: 'Block Definitions',
  tags: ['colour', 'style', 'setColour', 'setStyle', 'hue'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-anatomy.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
    'repo/packages/docs/docs/guides/design/blocks.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
