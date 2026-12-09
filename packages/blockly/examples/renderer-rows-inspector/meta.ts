// blockly example: Renderer Concepts: Rows and Elements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Renderer Concepts: Rows and Elements',
  summary:
    'A RenderInfo subclass that reports how a block was laid out: after measure it counts the rows and the elements in each. Select a block or change it and the readout beside the workspace follows.',
  section: 'Renderers',
  tags: ['RenderInfo', 'measure', 'rows', 'elements', 'makeRenderInfo_', 'blockRendering.Renderer', 'Types'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/concepts/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/concepts/rows.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/concepts/elements.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/concepts/info.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/concepts/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
