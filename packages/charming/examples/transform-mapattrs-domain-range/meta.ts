// charming example: mapAttrs: domain and range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapAttrs: domain and range",
  summary:
    "mapAttrs maps an attribute's values through a scale built from its domain and range. Left alone, the domain is the data's own extent, so the largest value always fills the range; give it a domain and values keep their true size. Bars of wandering values flip between the two, and the circle radii and fill share one call.",
  section: "Transform",
  tags: ["cm.mapAttrs", "domain", "range", "scale", "flow.transform"],
  docs: ["repo/docs/transform.md", "repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
