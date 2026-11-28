// Paper Shaders example: alpha in shader colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transparent colours over the page',
  summary:
    'Colours carry alpha (#rrggbbaa, rgba(), hsla(), or a 4-number array), and the canvas composites with the page. With colorBack fully transparent only the orbiting dots, themselves slightly see-through, cover the striped page and its text; the card fades the background in and out.',
  section: 'Colors & utilities',
  tags: ['u_colorBack', 'alpha', 'dotOrbitFragmentShader', 'getShaderColorFromString', 'transparency'],
  docs: [
    'repo/packages/shaders/src/get-shader-color-from-string.ts',
    'repo/packages/shaders/src/shaders/dot-orbit.ts',
    'repo/packages/shaders-react/src/shaders/dot-orbit.tsx',
    'repo/docs/src/shader-defs/dot-orbit-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
