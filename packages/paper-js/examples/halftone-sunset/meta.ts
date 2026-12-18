// paper-js example: Halftone sunset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone sunset',
  summary:
    'A sunset painted on a canvas becomes a hidden Raster; a grid of dots takes the average colour under each cell with getAverageColor and scales with its brightness, while a ripple runs through them every frame.',
  section: 'Highlights',
  tags: ['Raster', 'getAverageColor', 'fitBounds', 'brightness', 'scaling', 'Path.RegularPolygon'],
  docs: [
    'repo/content/07-Tutorials/06-Images/03-Color Averaging Image Areas/tutorial.txt',
    'repo/content/08-Reference/Raster/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/Color/class.txt',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
