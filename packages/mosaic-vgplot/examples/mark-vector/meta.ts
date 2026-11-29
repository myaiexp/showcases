// mosaic-vgplot example: vector field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "vector field",
  summary: "A sampled wind field with a vector per grid cell: u and v give the direction and length, so the arrows rotate to follow the flow.",
  section: "Marks",
  tags: ["vector", "rotate", "length", "wind"],
  docs: ["repo/docs/api/vgplot/marks.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
