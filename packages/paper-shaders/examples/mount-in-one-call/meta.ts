// Paper Shaders example: the ShaderMount constructor, argument by argument
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ShaderMount in one call',
  summary:
    'Everything the vanilla package needs: new ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount). Each argument is annotated; the shader is the simplex noise one, banded into colour steps.',
  section: 'ShaderMount',
  tags: ['ShaderMount', 'simplexNoiseFragmentShader', 'speed', 'frame', 'minPixelRatio', 'maxPixelCount', 'canvasElement'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/index.ts',
    'repo/packages/shaders/src/shaders/simplex-noise.ts',
    'repo/packages/shaders-react/src/shaders/simplex-noise.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
