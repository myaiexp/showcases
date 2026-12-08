// pts example: Line Markers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line Markers',
  summary:
    'Three lines spin, each built with Line.fromAngle, dotted with Line.subpoints and capped by an arrow or tick from Line.marker. A slider sets how many subpoints.',
  section: 'Op',
  tags: ['Line.fromAngle', 'Line.subpoints', 'Line.marker'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
