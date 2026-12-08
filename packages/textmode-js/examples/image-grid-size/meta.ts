// textmode-js example: Image sized in grid cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image sized in grid cells',
  summary:
    'A painted portrait is drawn with explicit width and height in grid cells, scaled around the size the library calculates to fit it. originalWidth and originalHeight report the picture\'s pixels, width and height its fitted cell size.',
  section: 'Media Sources',
  tags: ['image', 'width', 'height', 'originalWidth', 'originalHeight'],
  docs: ['repo/docs/media-sources.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
