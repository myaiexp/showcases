// blockly example: Modifying a Definition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Modifying a Definition',
  summary:
    'Two ways to change a block you do not own: copy its JSON under a new type with one key overridden, or wrap init and adjust the result. The original and both variants sit side by side.',
  section: 'Block Definitions',
  tags: ['jsonInit', 'Blockly.Blocks', 'createBlockDefinitionsFromJsonArray', 'defineBlocks'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/modify-definitions.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
