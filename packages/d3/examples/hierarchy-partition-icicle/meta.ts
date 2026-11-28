// d3 example: Partition as an icicle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Partition as an icicle",
  summary: "d3.partition lays a hierarchy out as adjacent rectangles, one band per depth, each as wide as its value. It is a space-filling icicle chart of D3's API index: modules, topics and the symbols under them. The padding slider opens gaps between bands, and the card zooms into one module after another by re-rooting.",
  section: "d3-hierarchy",
  tags: ["partition","partition.size","partition.padding","partition.round","hierarchy","node.sum","node.sort"],
  docs: ["repo/docs/d3-hierarchy/partition.md","repo/docs/d3-hierarchy/hierarchy.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
