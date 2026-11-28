// Paper Shaders example: Halftone CMYK: types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone CMYK: types',
  summary:
    'type picks how each ink screen is drawn (HalftoneCmykTypes: dots, ink, sharp). Three boxes show all three on the Default preset.',
  section: 'Image filters',
  tags: ['halftoneCmykFragmentShader', 'ShaderMount', 'setUniforms', 'u_type'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-cmyk.ts',
    'repo/packages/shaders-react/src/shaders/halftone-cmyk.tsx',
    'repo/docs/src/shader-defs/halftone-cmyk-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
