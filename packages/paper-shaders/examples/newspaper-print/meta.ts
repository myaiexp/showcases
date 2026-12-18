// Paper Shaders example: a poster printed in CMYK halftone
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Newspaper print',
  summary:
    'A painted poster through the CMYK halftone filter: cyan, magenta, yellow and black dot screens printed over paper, with ink flood, gain and a grain overlay. The card zooms in through the scale sizing uniform until the separate rotated screens show; the full view adds dot size and the ink/dots/sharp types.',
  section: 'Highlights',
  tags: ['halftoneCmykFragmentShader', 'HalftoneCmykTypes', 'u_image', 'u_floodC', 'u_gainY', 'u_scale', 'speed 0'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-cmyk.ts',
    'repo/packages/shaders-react/src/shaders/halftone-cmyk.tsx',
    'repo/docs/src/shader-defs/halftone-cmyk-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
