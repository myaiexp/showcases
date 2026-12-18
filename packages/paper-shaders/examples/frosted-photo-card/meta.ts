// Paper Shaders example: a photo behind fluted glass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Frosted photo card',
  summary:
    'A photo card in the style of ribbed bathroom glass: the fluted glass filter refracts a painted sunset into prism-shaped lines with shadows and highlights, and leaves a clear strip at the bottom (marginBottom) for the caption. The filter is static; the card slides the ribs with shift.',
  section: 'Highlights',
  tags: ['flutedGlassFragmentShader', 'GlassDistortionShapes', 'GlassGridShapes', 'u_marginBottom', 'u_shift', 'mipmaps'],
  docs: [
    'repo/packages/shaders/src/shaders/fluted-glass.ts',
    'repo/packages/shaders-react/src/shaders/fluted-glass.tsx',
    'repo/docs/src/shader-defs/fluted-glass-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
