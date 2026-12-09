// blockly example: Block State and Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Block State and Data',
  summary:
    'Per-instance state on blocks: setDeletable, setMovable, setEditable and the data string. The saved JSON beside the workspace shows what each setting serializes to.',
  section: 'Block Definitions',
  tags: ['setDeletable', 'setMovable', 'setEditable', 'block.data', 'serialization.blocks.save', 'moveBy'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/block-state.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
