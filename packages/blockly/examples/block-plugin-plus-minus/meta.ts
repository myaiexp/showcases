// blockly example: Plus and Minus Mutator Buttons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plus and Minus Mutator Buttons',
  summary:
    '@blockly/block-plus-minus swaps the mutator gear on if, join-text and make-list blocks for plus and minus buttons on the block itself. The plugin replaces those core blocks for the whole page, so this example installs it for its own mount only.',
  section: 'Block Plugins',
  tags: ['block-plus-minus', 'plus', 'minus', 'Extensions.TEST_ONLY', 'controls_if', 'text_join', 'lists_create_with'],
  docs: [
    'repo/packages/plugins/block-plus-minus/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/mutators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
