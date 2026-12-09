// blockly example: Custom Renderer: Shapes by Connection Check
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Renderer: Shapes by Connection Check',
  summary:
    'shapeFor picks a connection\'s shape from its check: Number and String connections get a rectangular tab, everything else the default puzzle tab. The sample\'s number inputs turn square while the if\'s boolean stays puzzle-shaped.',
  section: 'Renderers',
  tags: ['shapeFor', 'getCheck', 'ConstantProvider.init', 'SHAPES.PUZZLE', 'makePuzzleTab', 'connection type'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/create-custom-renderers/connection-shapes.mdx',
    'repo/packages/docs/docs/codelabs/custom-renderer/typed-connection-shapes.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/renderers/concepts/constants.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
