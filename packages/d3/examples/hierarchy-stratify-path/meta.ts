// d3 example: stratify.path: a file tree from paths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "stratify.path: a file tree from paths",
  summary: "stratify().path(d => d.path) builds the hierarchy from slash-separated paths and invents every intermediate directory that no row names. A flat list of the API index's symbol paths becomes a file listing with its generated folders marked, and a tidy tree beside it; the name filter narrows the listing.",
  section: "d3-hierarchy",
  tags: ["stratify","stratify.path","hierarchy","node.descendants","node.sort"],
  docs: ["repo/docs/d3-hierarchy/stratify.md","repo/docs/d3-hierarchy/hierarchy.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
