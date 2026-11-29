// charming example: GLSL position on the GPU
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GLSL position on the GPU',
  summary:
    'A circle\'s position can be a GLSL function from one number to a vec2. The data is just the numbers 0 to 1; the GPU turns each into a point on a turning spiral, so JavaScript never touches a single coordinate.',
  section: 'WebGL',
  tags: ['cm.glsl', 'position', 'vec2', 'cm.circle', 'cm.webgl'],
  docs: ['repo/docs/webgl.md', 'repo/docs/why-charming.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
