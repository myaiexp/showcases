// g2 example: polar: a rose chart with angles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "polar: a rose chart with angles",
  summary:
    'US population by year as a rose. polar bends x into an angle and y into a radius; startAngle, endAngle and innerRadius carve out part of the circle.',
  section: "Coordinate",
  tags: ['coordinate', 'polar', 'startAngle', 'endAngle', 'innerRadius', 'outerRadius'],
  docs: [
    'repo/site/docs/manual/core/coordinate/polar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
