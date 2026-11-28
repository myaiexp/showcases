// g2 example: Linear scale range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale range",
  summary:
    'Horsepower against mileage with the y scale squeezed into part of the plot. range sets which fraction of the axis the domain maps onto; the default for y is [1, 0], bottom to top.',
  section: "Scale",
  tags: ['scale', 'linear', 'range', 'rangeMin', 'rangeMax'],
  docs: [
    'repo/site/docs/manual/core/scale/linear.en.md',
    'repo/site/docs/manual/core/scale/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
