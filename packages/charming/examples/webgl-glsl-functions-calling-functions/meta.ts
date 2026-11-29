// charming example: GLSL functions calling GLSL functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GLSL functions calling GLSL functions',
  summary:
    'A cm.glsl function can be interpolated into another one and called by name. Here position calls a shared curve function and stroke calls a palette function; each helper carries no interpolations of its own, so the time is passed in as an argument.',
  section: 'WebGL',
  tags: ['cm.glsl', 'interpolated function', 'position', 'stroke', 'cm.webgl'],
  docs: ['repo/docs/webgl.md', 'repo/docs/why-charming.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
