// g2 example: radial: bars around a centre
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "radial: bars around a centre",
  summary:
    'Survey answers as arcs that grow around the centre. radial is polar with x and y swapped; endAngle shortens the sweep and innerRadius opens the middle.',
  section: "Coordinate",
  tags: ['coordinate', 'radial', 'innerRadius', 'endAngle'],
  docs: [
    'repo/site/docs/manual/core/coordinate/radial.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
