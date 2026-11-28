// d3 example: sort, rank, permute and shuffle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sort, rank, permute and shuffle",
  summary: "Ten values as bars: sort reorders with a comparator (ascending, descending, or by a derived key), rank turns each into its position, permute applies an index order to a second array of labels, and shuffle mixes them with a seeded generator. The bars slide to each new order.",
  section: "d3-array",
  tags: ["sort","ascending","descending","rank","permute","shuffle","shuffler","reverse"],
  docs: ["repo/docs/d3-array/sort.md","repo/docs/d3-array/summarize.md","repo/docs/d3-random.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
