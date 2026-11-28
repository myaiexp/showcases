// d3 example: Circle packing: padding and radius
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Circle packing: padding and radius",
  summary: "d3.pack nests circles: each leaf's area is its value, and every parent circle encloses its children. pack.padding sets the gap between siblings (and, as the slider goes up, the nesting inset), pack.radius overrides the leaf-area rule with a fixed size. D3's API index, modules as the big circles, topics inside.",
  section: "d3-hierarchy",
  tags: ["pack","pack.padding","pack.radius","pack.size","hierarchy","node.sum","node.sort"],
  docs: ["repo/docs/d3-hierarchy/pack.md","repo/docs/d3-hierarchy/hierarchy.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
