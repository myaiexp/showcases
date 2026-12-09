// blockly example: Icon State Serialization
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Icon State Serialization',
  summary:
    'A tally icon that counts clicks and saves the count: it implements saveState and loadState and is registered with icons.registry, so the count appears under the block\'s icons key in the saved JSON and survives a reload.',
  section: 'Icons',
  tags: ['ISerializable', 'saveState', 'loadState', 'icons.registry.register', 'IconType', 'serialization.blocks.save'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/save-and-load.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/basic-implementation.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
