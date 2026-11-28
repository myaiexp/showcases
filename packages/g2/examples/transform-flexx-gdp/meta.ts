// g2 example: flexX: bar width as a second variable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "flexX: bar width as a second variable",
  summary:
    'Countries as bars whose width is their population and height their life expectancy. flexX reads the width from a field and lets the bars share the axis in proportion.',
  section: "Transform",
  tags: ['flexX', 'field', 'channel', 'reducer'],
  docs: [
    'repo/site/docs/manual/core/transform/flexX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
