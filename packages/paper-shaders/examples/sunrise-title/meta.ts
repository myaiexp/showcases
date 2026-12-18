// Paper Shaders example: god rays behind a title
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sunrise behind a title',
  summary:
    'God rays as a title card: warm rays with a bloom fan out from a light source below the text. The source is the graphic centre, moved with the offsetY sizing uniform, and a frame loop lifts it with setUniforms() while the rays animate on their own.',
  section: 'Highlights',
  tags: ['godRaysFragmentShader', 'u_offsetY', 'u_colorBloom', 'u_density', 'u_midIntensity', 'setUniforms'],
  docs: [
    'repo/packages/shaders/src/shaders/god-rays.ts',
    'repo/packages/shaders-react/src/shaders/god-rays.tsx',
    'repo/docs/src/shader-defs/god-rays-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
