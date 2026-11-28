// Paper Shaders example: colour strings parsed for uniforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour strings to uniforms',
  summary:
    'Every colour uniform is a vec4 of 0 to 1 floats; getShaderColorFromString() makes one from #rgb, #rrggbb, #rrggbbaa, rgb()/rgba() and hsl()/hsla() strings (or passes a 3- or 4-number array through). The comma syntax is required: the space-separated rgb(0 160 255) and named colours like tomato come back as the fallback grey. The parsed colours drive a simplex noise.',
  section: 'Colors & utilities',
  tags: ['getShaderColorFromString', 'u_colors', 'hex', 'rgba', 'hsla', 'vec4'],
  docs: [
    'repo/packages/shaders/src/get-shader-color-from-string.ts',
    'repo/packages/shaders/src/shaders/simplex-noise.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
