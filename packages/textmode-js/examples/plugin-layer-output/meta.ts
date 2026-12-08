// textmode-js example: Plugin layer output transform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin layer output transform',
  summary:
    'A plugin hooks layerOutput and runs its own shader over the resolved image of every user layer, bending its rows into waves, then returns the result as the layer\'s output. The base layer is left alone, so only the banner layer ripples.',
  section: 'Plugins',
  tags: ['layerOutput', 'createShader', 'createFramebuffer', 'TextmodeLayerOutputTransformContext', 'plugins'],
  docs: ['repo/docs/plugins.md', 'repo/docs/shaders.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
