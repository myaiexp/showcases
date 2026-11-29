// charming example: A d3-scale passed to mapAttrs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A d3-scale passed to mapAttrs",
  summary:
    "A scale is any function, so a d3-scale constructor can go straight into mapAttrs, which calls it with the domain, the range and the other options. scaleQuantize turns a smooth value into five stepped colours and scaleSymlog bends the radius; both are d3's, named in the scale option, and the transform infers their domains from the data.",
  section: "Scale",
  tags: ["mapAttrs", "d3-scale", "scaleQuantize", "scaleSymlog", "scale"],
  docs: ["repo/docs/scale.md", "repo/docs/transform.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
