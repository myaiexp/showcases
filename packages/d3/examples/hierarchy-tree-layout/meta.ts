// d3 example: The tidy tree: size, nodeSize, separation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The tidy tree: size, nodeSize, separation",
  summary: "d3.tree gives each node an x and y so no subtrees overlap and parents sit over their children. size fits the layout to a box, nodeSize fixes the spacing instead (the tree can then overflow), and separation sets how far apart siblings and cousins sit. Controls flip orientation and the separation rule; the API index is the data.",
  section: "d3-hierarchy",
  tags: ["tree","tree.size","tree.nodeSize","tree.separation","hierarchy","node.links","linkHorizontal"],
  docs: ["repo/docs/d3-hierarchy/tree.md","repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-shape/link.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
