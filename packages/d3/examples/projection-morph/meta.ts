// d3 example: One world, morphing projections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One world, morphing projections',
  summary:
    'The world map flowing from Equal Earth to a conic equal-area, equirectangular, azimuthal equidistant and Natural Earth. Each step blends two raw projections point by point; geoProjectionMutator swaps the blend in every frame of an eased transition.tween, and fitExtent refits the sphere.',
  section: 'Highlights',
  tags: ['geoProjectionMutator', 'geoEqualEarthRaw', 'geoConicEqualAreaRaw', 'geoEquirectangularRaw', 'geoAzimuthalEquidistantRaw', 'geoNaturalEarth1Raw', 'projection.fitExtent', 'geoPath', 'geoGraticule10', 'transition.tween', 'easeCubicInOut'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-geo/projection.md',
    'repo/docs/d3-geo/cylindrical.md',
    'repo/docs/d3-geo/azimuthal.md',
    'repo/docs/d3-geo/conic.md',
    'repo/docs/d3-geo/path.md',
    'repo/docs/d3-geo/shape.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-ease.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
