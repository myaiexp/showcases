// d3 example: interpolateTransformSvg
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "interpolateTransformSvg",
  summary: "interpolateTransformSvg decomposes two SVG transform strings into translate, rotate, skew and scale and interpolates each part, so a rotation turns the short way instead of shearing. A ghost shows the naive matrix blend for comparison. Cards and sliders drive t.",
  section: "d3-interpolate",
  tags: ["interpolateTransformSvg","interpolateString","interpolateTransformCss"],
  docs: ["repo/docs/d3-interpolate/transform.md","repo/docs/d3-interpolate/value.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
