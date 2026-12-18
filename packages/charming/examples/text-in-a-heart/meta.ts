// charming example: Text poured into a heart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text poured into a heart',
  summary:
    'A sentence flowed through a beating heart. cm.pathPolygon turns parametric heart points into a closed path, cm.layoutTextInPath hatches it at the line height (turning the hatch angle over time) and fills each segment with Pretext line breaking, and cm.svg binds the fragments to rotated <text> nodes. The text repeats until the shape is full.',
  section: 'Highlights',
  tags: ['cm.layoutTextInPath', 'angle', 'repeat', 'cm.pathPolygon', 'cm.svg', 'data binding'],
  docs: ['repo/docs/pretext.md', 'repo/docs/path.md', 'repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
