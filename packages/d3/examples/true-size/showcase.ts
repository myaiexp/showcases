// d3 showcase: The True Size
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'The True Size',
  summary:
    'A Mercator world where every country is a handle. Drag one toward the equator or a pole and it keeps its true size and shape on the globe, because the drag is a rotation of its geometry, while the map swells or shrinks it; Tissot circles show the same distortion everywhere at once. Morph between Mercator, Equal Earth and a globe, jump to telling comparisons, and read each country\u2019s true area against how big it looks.',
  tags: [
    'geoProjectionMutator',
    'geoRotation',
    'rotation.invert',
    'geoCentroid',
    'geoArea',
    'geoCircle',
    'geoGraticule',
    'geoInterpolate',
    'geoPath',
    'geoMercator',
    'geoEqualEarth',
    'geoOrthographic',
    'projection.invert',
    'projection.clipExtent',
    'projection.clipAngle',
    'drag',
    'selection.transition',
    'transition.tween',
    'timer',
    'format',
  ],
  docs: [
    'repo/docs/d3-geo/projection.md',
    'repo/docs/d3-geo/math.md',
    'repo/docs/d3-geo/shape.md',
    'repo/docs/d3-geo/path.md',
    'repo/docs/d3-geo/azimuthal.md',
    'repo/docs/d3-geo/cylindrical.md',
    'repo/docs/d3-drag.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-timer.md',
    'repo/docs/d3-format.md',
  ],
  added: '2026-12-19',
});
