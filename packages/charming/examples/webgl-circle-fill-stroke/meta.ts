// charming example: WebGL circle: fill, stroke or both
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WebGL circle: fill, stroke or both',
  summary:
    'A WebGL circle is filled when it has a fill (or no stroke) and only outlined when it has a stroke. Left, a fill alone; middle, a stack of stroke-only circles; right, both together, with the opacities the renderer accepts.',
  section: 'WebGL',
  tags: ['cm.webgl', 'cm.circle', 'fill', 'stroke', 'fillOpacity', 'strokeOpacity'],
  docs: ['repo/docs/webgl.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
