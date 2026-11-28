// d3 example: Contours of a volcano
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Contours of a volcano",
  summary: "d3.contours() on the docs' Maunga Whau grid: one filled MultiPolygon per threshold, drawn by geoPath over geoIdentity and coloured with scaleSequential. A slider sets how many thresholds slice the 94-195 m height range; cards step through counts.",
  section: "d3-contour",
  tags: ["contours","contours.size","contours.thresholds","geoPath","geoIdentity","scaleSequential","interpolateMagma"],
  docs: ["repo/docs/d3-contour/contour.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md","repo/docs/d3-scale/sequential.md","repo/docs/d3-scale-chromatic/sequential.md","repo/docs/d3-array/ticks.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
