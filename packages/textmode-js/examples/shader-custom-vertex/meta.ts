// textmode-js example: Custom vertex and fragment shader
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom vertex and fragment shader',
  summary:
    'createShader() compiles a vertex and a fragment shader together, so the whole pipeline is yours. A procedural interference pattern is rendered by it into a framebuffer, which image() draws, with a slider for the pattern scale.',
  section: 'Shaders',
  tags: ['createShader', 'shader', 'setUniforms', 'createFramebuffer', 'resetShader'],
  docs: ['repo/docs/shaders.md', 'repo/docs/framebuffers.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
