// giro3d example: A custom image source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom image source',
  summary: 'A class extending ImageSource draws a labelled metre grid for every tile request, finer as you zoom in.',
  section: 'Image Sources',
  tags: ['ImageSource', 'ImageResult', 'getImages'],
  docs: ['repo/src/sources/ImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
