// d3 example: Links: linkHorizontal and linkVertical
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Links: linkHorizontal and linkVertical",
  summary: "A small tree laid out twice with d3.tree and joined by link generators, one linkHorizontal and one linkVertical. The default accessors read a link's source and target points, so tree links draw directly.",
  section: "d3-shape",
  tags: ["linkHorizontal","linkVertical","link.x","link.y","link.source","link.target"],
  docs: [
    "repo/docs/d3-shape/link.md",
    "repo/docs/d3-shape.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
