// d3 example: Namespaces: d3.create, d3.creator and prefixes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Namespaces: d3.create, d3.creator and prefixes",
  summary: "Detached trees are built with d3.create, and elements are made in the right namespace with prefixed names like svg:circle. The list shows d3.namespaces and what d3.namespace and d3.creator return for the names used.",
  section: "d3-selection",
  tags: ["create","creator","namespace","namespaces","selection.append"],
  docs: [
    "repo/docs/d3-selection/namespaces.md",
    "repo/docs/d3-selection/modifying.md",
    "repo/docs/d3-selection/selecting.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
