// blockly example: Custom Field: SVG View and JSON Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Field: SVG View and JSON Options',
  summary:
    'A battery-gauge field that draws its own SVG bar in initView and render_, reports its size, and takes max and unit options straight from the block\'s JSON through fromJson.',
  section: 'Custom Fields',
  tags: ['initView', 'render_', 'size_', 'createSvgElement', 'fromJson', 'fieldRegistry.register'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/fields/customizing-fields/creating.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
