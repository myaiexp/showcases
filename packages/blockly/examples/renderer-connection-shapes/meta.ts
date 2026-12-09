// blockly example: Custom Renderer: Connection Shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Renderer: Connection Shapes',
  summary:
    'A renderer that replaces the basic shapes of connections: makeNotch draws a triangular notch and makePuzzleTab a square tab, each as a pair of paths drawn from opposite ends. The geras and custom renderers can be swapped.',
  section: 'Renderers',
  tags: ['makeNotch', 'makePuzzleTab', 'svgPaths.line', 'svgPaths.point', 'pathLeft', 'pathRight', 'pathUp', 'pathDown'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/create-custom-renderers/connection-shapes.mdx',
    'repo/packages/docs/docs/codelabs/custom-renderer/change-connection-shapes.mdx',
    'repo/packages/docs/docs/codelabs/custom-renderer/understand-connection-shapes.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
