// charming example: mapAttrs: an ordinal scale for categories
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapAttrs: an ordinal scale for categories",
  summary:
    "With scale set to cm.scaleOrdinal, mapAttrs treats the values as categories: the domain is the distinct values, in order of appearance, and the range gives one output for each. Three kinds of event drift across lanes, and one call maps the category both to a lane y position and to a colour.",
  section: "Transform",
  tags: ["cm.mapAttrs", "cm.scaleOrdinal", "domain", "range", "scale"],
  docs: ["repo/docs/transform.md", "repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
