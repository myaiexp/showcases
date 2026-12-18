// mosaic-vgplot example: Earthquake globe
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Earthquake globe',
  summary:
    'Strong earthquakes as dots sized by exp(magnitude) on an orthographic globe with a graticule and land outlines. Two sliders write Params that turn the projection.',
  section: 'Highlights',
  tags: ['geo', 'sphere', 'graticule', 'projectionType', 'projectionRotate', 'Param.value', 'slider', 'sql'],
  docs: [
    'repo/docs/api/vgplot/marks.md',
    'repo/docs/api/vgplot/attributes.md',
    'repo/docs/api/core/param.md',
    'repo/docs/api/inputs/slider.md',
    'repo/docs/api/sql/expressions.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
