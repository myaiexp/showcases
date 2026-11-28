// d3 example: Stack: order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stack: order",
  summary: "US recorded-music revenue by format group, stacked with each stack.order in turn. The order changes only which layer sits on the baseline: none keeps the key order, ascending and descending sort by total, insideOut puts the biggest in the middle, appearance by first peak.",
  section: "d3-shape",
  tags: ["stack","stack.keys","stack.order","stackOrderNone","stackOrderAscending","stackOrderDescending","stackOrderInsideOut","stackOrderReverse","stackOrderAppearance","area"],
  docs: [
    "repo/docs/d3-shape/stack.md",
    "repo/docs/d3-shape/area.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
