// g2 example: helix: a year as a spiral
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "helix: a year as a spiral",
  summary:
    'A daily series wound onto a spiral so more than a year fits in a small square. helix takes startAngle, endAngle and innerRadius for the winding.',
  section: "Coordinate",
  tags: ['coordinate', 'helix', 'startAngle', 'endAngle', 'innerRadius'],
  docs: [
    'repo/site/docs/manual/core/coordinate/helix.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
