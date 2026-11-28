// d3 example: cluster against tree
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cluster against tree",
  summary: "d3.cluster is the dendrogram sibling of d3.tree: it puts every leaf at the same depth so the tips line up, where the tree leaves them at their own. The same radial hierarchy of D3's API index morphs between the two layouts as the select (or the card's timer) switches.",
  section: "d3-hierarchy",
  tags: ["cluster","cluster.size","cluster.separation","tree","tree.size","hierarchy","linkRadial"],
  docs: ["repo/docs/d3-hierarchy/cluster.md","repo/docs/d3-hierarchy/tree.md","repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-shape/link.md","repo/docs/d3-shape/radial-link.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
