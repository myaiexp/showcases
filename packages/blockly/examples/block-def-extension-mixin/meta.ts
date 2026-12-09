// blockly example: Extensions and Mixins
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Extensions and Mixins',
  summary:
    'A JSON block that gets a dynamic tooltip from an extension and a helper method from a mixin. The generator calls the mixin\'s method, the extension runs once per block.',
  section: 'Block Definitions',
  tags: ['Extensions.register', 'Extensions.registerMixin', 'extensions', 'setTooltip', 'this.getField'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/extensions.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/json-and-js.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
