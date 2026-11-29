// charming example: mapAttrs: interpolate colour ramps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapAttrs: interpolate colour ramps",
  summary:
    "For a continuous scale, interpolate takes the normalised value between 0 and 1 and returns any output, such as a colour. A field of values is mapped through three different ramps in turn, and a second pass shows the scale option: scaleSqrt bends the same values so low ones spread out.",
  section: "Transform",
  tags: ["cm.mapAttrs", "interpolate", "scale", "cm.scaleSqrt"],
  docs: ["repo/docs/transform.md", "repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
