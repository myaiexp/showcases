// textmode-js example: Pixelate filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixelate filter',
  summary:
    'The finished glyph image is blocked into squares by the pixelate filter, called with the numeric shorthand for pixelSize. A slider moves from fine detail to chunky mosaic.',
  section: 'Filters',
  tags: ['filter', 'pixelate', 'pixelSize'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
