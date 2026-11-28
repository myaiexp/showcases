// Paper Shaders example: Fluted Glass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fluted Glass',
  summary:
    'Streaked, ribbed distortions over an image, a mix of clarity and obscurity. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['flutedGlassFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorShadow', 'u_colorHighlight', 'u_shadows', 'u_highlights', 'u_size', 'u_shape', 'u_angle'],
  docs: [
    'repo/packages/shaders/src/shaders/fluted-glass.ts',
    'repo/packages/shaders-react/src/shaders/fluted-glass.tsx',
    'repo/docs/src/shader-defs/fluted-glass-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
