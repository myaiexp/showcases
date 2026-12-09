// blockly example: Custom Renderer: Override Constants
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Renderer: Override Constants',
  summary:
    'Three renderers on the same blocks: geras, and a registered \'chunky\' renderer whose ConstantProvider widens the notch, shrinks the tab and sharpens the corners. A control swaps renderers by rebuilding the workspace.',
  section: 'Renderers',
  tags: ['blockRendering.Renderer', 'ConstantProvider', 'makeConstants_', 'blockRendering.register', 'NOTCH_WIDTH', 'TAB_HEIGHT', 'CORNER_RADIUS'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/create-custom-renderers/basic-implementation.mdx',
    'repo/packages/docs/docs/codelabs/custom-renderer/override-constants.mdx',
    'repo/packages/docs/docs/codelabs/custom-renderer/define-and-register-a-custom-renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
