// textmode-js example: Two-pass shader pipeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two-pass shader pipeline',
  summary:
    'A first framebuffer holds bars of letters. A material shader samples its three attachments with a wavy offset and writes the result into a second framebuffer, which is then drawn to the layer. The wave amount is a uniform with a slider.',
  section: 'Framebuffers',
  tags: ['createFramebuffer', 'createMaterialShader', 'shader', 'setUniforms', 'textures', 'resetShader'],
  docs: ['repo/docs/framebuffers.md', 'repo/docs/shaders.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
