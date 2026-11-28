// Paper Shaders example: uniforms driven by the pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live uniforms from the pointer',
  summary:
    'setUniforms() accepts a partial set of uniforms and skips values that did not change, so it is cheap to call on every pointer move. Pointer x sets swirl, y sets distortion, and both move the gradient centre through the offsetX/offsetY sizing uniforms.',
  section: 'ShaderMount',
  tags: ['setUniforms', 'u_offsetX', 'u_offsetY', 'u_swirl', 'u_distortion', 'pointermove'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/docs/src/shader-defs/mesh-gradient-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
