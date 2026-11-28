// Paper Shaders example: ShaderMount running hand-written GLSL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your own fragment shader',
  summary:
    'ShaderMount takes any GLSL ES 3.0 fragment shader. Three short hand-written ones (rings, plasma, stripes) read the vertex stage\'s v_objectUV and the u_time that ShaderMount sets, plus two uniforms of their own. A program is fixed per mount, so switching shaders disposes the mount and builds a new one.',
  section: 'ShaderMount',
  tags: ['ShaderMount', 'fragmentShader', 'u_time', 'v_objectUV', 'dispose', 'vertexShaderSource'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/vertex-shader.ts',
    'repo/packages/shaders/src/shader-sizing.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
