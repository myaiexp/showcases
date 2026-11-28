// Paper Shaders example: Spiral: stroke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spiral: stroke',
  summary:
    'The stroke uniforms: u_strokeWidth is the thickness, u_strokeTaper thins the line away from the centre, u_strokeCap adds width at the centre (needs strokeWidth other than 0.5).',
  section: 'Patterns',
  tags: ['spiralFragmentShader', 'ShaderMount', 'u_strokeWidth', 'u_strokeTaper', 'u_strokeCap'],
  docs: [
    'repo/packages/shaders/src/shaders/spiral.ts',
    'repo/packages/shaders-react/src/shaders/spiral.tsx',
    'repo/docs/src/shader-defs/spiral-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
