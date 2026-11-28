// Paper Shaders example: Metaballs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Metaballs',
  summary:
    'Gooey balls moving around the centre and merging into smooth organic shapes. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['metaballsFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorBack', 'u_count', 'u_size'],
  docs: [
    'repo/packages/shaders/src/shaders/metaballs.ts',
    'repo/packages/shaders-react/src/shaders/metaballs.tsx',
    'repo/docs/src/shader-defs/metaballs-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
