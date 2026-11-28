// d3 example: packSiblings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "packSiblings",
  summary: "d3.packSiblings packs circles of given radii together with no hierarchy, setting each one's x and y and returning nothing else. Fifty random radii are packed tightly around the origin; the card adds circles one at a time and the full view lets you change the count and the spread of the radii.",
  section: "d3-hierarchy",
  tags: ["packSiblings","packEnclose","randomLcg","randomLogNormal","scaleSequential"],
  docs: ["repo/docs/d3-hierarchy/pack.md","repo/docs/d3-random.md","repo/docs/d3-scale/sequential.md","repo/docs/d3-scale-chromatic/sequential.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
