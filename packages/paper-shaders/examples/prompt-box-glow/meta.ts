// Paper Shaders example: a prompt box framed by the pulsing border
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glowing prompt box',
  summary:
    'An AI-style prompt box: the textarea is a child of the shader element and the pulsing border draws a rounded, smoky frame round it. Margins inset the frame, aspectRatio auto follows the wide box, and focus raises bloom and smoke with setUniforms() and speeds the spots up with setSpeed().',
  section: 'Highlights',
  tags: ['pulsingBorderFragmentShader', 'PulsingBorderAspectRatios', 'u_marginLeft', 'u_bloom', 'u_smoke', 'setUniforms', 'setSpeed'],
  docs: [
    'repo/packages/shaders/src/shaders/pulsing-border.ts',
    'repo/packages/shaders-react/src/shaders/pulsing-border.tsx',
    'repo/docs/src/shader-defs/pulsing-border-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
