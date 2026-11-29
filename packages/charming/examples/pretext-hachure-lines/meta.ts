// charming example: Pretext lines: the hachure behind the layout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pretext lines: the hachure behind the layout',
  summary:
    'Besides the text fragments, layoutTextInPath returns lines, the parallel segments clipped to the shape along which the text was placed. They are meant for debugging; here they are stroked behind the text while the angle and lineHeight drift, so you can see where each run of words sits.',
  section: 'Pretext',
  tags: ['cm.layoutTextInPath', 'lines', 'hachure', 'angle', 'lineHeight'],
  docs: ['repo/docs/pretext.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
