// d3 example: path, ancestors, find and links
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "path, ancestors, find and links",
  summary: "On a radial tree of D3's API index, node.path(target) is the shortest route between two nodes through their common ancestor, node.ancestors() the line to the root, node.find locates a node by name and node.links() gives every edge. Hover a node to see its ancestors; click to pin a second end and trace the path between them.",
  section: "d3-hierarchy",
  tags: ["node.path","node.ancestors","node.find","node.links","node.descendants","tree","hierarchy"],
  docs: ["repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-hierarchy/tree.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
