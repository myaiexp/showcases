// d3 example: Partition as a sunburst
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Partition as a sunburst",
  summary: "The same partition layout, read as polar coordinates: x becomes the angle and y the radius, and d3.arc draws each cell as an annular sector. D3's API index becomes a sunburst whose rings are modules, topics and symbols; hover names a cell and its ancestors, and cards sweep a highlight round the modules.",
  section: "d3-hierarchy",
  tags: ["partition","partition.size","d3.arc","node.ancestors","hierarchy","node.sum"],
  docs: ["repo/docs/d3-hierarchy/partition.md","repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-shape/arc.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
