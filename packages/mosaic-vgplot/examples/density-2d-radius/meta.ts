// mosaic-vgplot example: density with r density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "density with r density",
  summary: "The density column mapped to dot radius instead of colour: big dots where epicentres crowd, specks where they thin out, on a coarse grid set by pixelSize.",
  section: "Density marks",
  tags: ["density", "r", "pixelSize", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
