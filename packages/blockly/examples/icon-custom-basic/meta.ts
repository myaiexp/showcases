// blockly example: Custom Icon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Icon',
  summary:
    'A priority icon subclassing Blockly.icons.Icon: getType, initView with SVG, getSize, getWeight and onClick. Clicking the flag cycles its colour, and a second icon shows how weight orders icons on the block.',
  section: 'Icons',
  tags: ['icons.Icon', 'IconType', 'initView', 'getSize', 'getWeight', 'onClick', 'addIcon', 'isShownWhenCollapsed'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/basic-implementation.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/icons/creating-custom-icons/use-custom-icons.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
