// blockly example: Destroy Hook
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Destroy Hook',
  summary:
    'A smart-lamp block that claims a connection when created and releases it from its destroy hook. A live list beside the workspace shows the connections as blocks are added and deleted.',
  section: 'Block Definitions',
  tags: ['destroy', 'Extensions.registerMixin', 'serialization.blocks.append', 'dispose'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/destroy.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/extensions.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
