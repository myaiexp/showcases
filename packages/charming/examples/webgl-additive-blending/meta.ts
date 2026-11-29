// charming example: WebGL additive blending
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WebGL additive blending',
  summary:
    'WebGL circles and rects blend additively, so overlapping shapes add up instead of covering each other. Three translucent circles in red, green and blue make cyan, magenta and yellow where they cross, and white where all three meet.',
  section: 'WebGL',
  tags: ['cm.circle', 'additive blending', 'fillOpacity', 'cm.webgl'],
  docs: ['repo/docs/webgl.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
