// d3 example: Links: id, distance, strength
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Links: id, distance, strength",
  summary: "forceLink turns an array of {source, target} ids into springs. link.id resolves the ids to nodes, link.distance sets the rest length, link.strength how hard each spring pulls (by default it is lower for well-connected nodes), and link.iterations how many passes it makes. The links also stay visible through a spring-stretch colour.",
  section: "d3-force",
  tags: ["forceLink","link.id","link.distance","link.strength","link.iterations","link.links","forceManyBody"],
  docs: ["repo/docs/d3-force/link.md","repo/docs/d3-force/many-body.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
