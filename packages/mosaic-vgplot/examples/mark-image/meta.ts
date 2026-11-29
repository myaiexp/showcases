// mosaic-vgplot example: image from data URLs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "image from data URLs",
  summary: "Image marks at x and y, with the pictures made in code as data URLs: a disc painted on a canvas per species, placed at each species' mean position and sized by a constant width.",
  section: "Marks",
  tags: ["image", "src", "width", "height"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
