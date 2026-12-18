// d3 example: Flooding a volcano with contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flooding a volcano with contours',
  summary:
    'Maunga Whau’s heights from the docs’ volcano grid as filled contour bands on a magma ramp, with water rising and falling over it. The water is one contour, recomputed every frame with contours.contour; in the full view the pointer’s height sets the level.',
  section: 'Highlights',
  tags: ['contours', 'contours.size', 'contours.thresholds', 'contours.contour', 'geoIdentity', 'geoPath', 'scaleSequential', 'interpolateMagma', 'timer'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-contour/contour.md',
    'repo/docs/d3-geo/projection.md',
    'repo/docs/d3-geo/path.md',
    'repo/docs/d3-scale/sequential.md',
    'repo/docs/d3-scale-chromatic/sequential.md',
    'repo/docs/d3-timer.md',
    'repo/docs/public/data/volcano.json',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
