// d3 example: blur and blur2
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "blur and blur2",
  summary: "d3.blur smooths a noisy 1-D series in place with a fast box-blur approximation of a Gaussian; d3.blur2 does the same to a 2-D grid with separate x and y radii. The top strip is noise being blurred, the lower picture the Maunga Whau volcano grid; the radius slider moves both.",
  section: "d3-array",
  tags: ["blur","blur2","blurImage","extent"],
  docs: ["repo/docs/d3-array/blur.md","repo/docs/d3-array/summarize.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
