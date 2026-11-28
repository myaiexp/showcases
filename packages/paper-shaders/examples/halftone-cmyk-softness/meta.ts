// Paper Shaders example: Halftone CMYK: softness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone CMYK: softness',
  summary:
    'softness is the edge sharpness of the dots, from crisp print to blurred ink. Three boxes show 0, 0.5 and 1.',
  section: 'Image filters',
  tags: ['halftoneCmykFragmentShader', 'ShaderMount', 'setUniforms', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-cmyk.ts',
    'repo/packages/shaders-react/src/shaders/halftone-cmyk.tsx',
    'repo/docs/src/shader-defs/halftone-cmyk-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
