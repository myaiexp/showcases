// charming example: GLSL rect geometry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GLSL rect geometry',
  summary:
    'Besides circles, a rect\'s x, y, width and height can be GLSL functions of a number. Two hundred bars are placed and sized entirely on the GPU, with the bar index as the only datum, while the fill stays an ordinary JavaScript accessor.',
  section: 'WebGL',
  tags: ['cm.rect', 'cm.glsl', 'x', 'y', 'width', 'height', 'cm.webgl'],
  docs: ['repo/docs/webgl.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
