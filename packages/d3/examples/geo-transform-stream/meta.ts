// d3 example: geoTransform: your own stream
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoTransform: your own stream",
  summary: "geoTransform wraps a handful of stream methods into a projection-like object, so geoPath can bend geometry with any function. Here the point method ripples the world's lon-lat plane in a sine wave before drawing; geoStream counts the vertices flowing through. Amplitude and wavelength are sliders.",
  section: "d3-geo",
  tags: ["geoTransform","geoStream","geoPath","geoEquirectangular","stream.point"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/stream.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/cylindrical.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
