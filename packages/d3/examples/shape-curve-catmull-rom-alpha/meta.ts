// d3 example: curveCatmullRom.alpha
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "curveCatmullRom.alpha",
  summary: "Catmull-Rom splines parameterise by alpha: 0 is uniform and can loop or cusp across uneven spacing, 0.5 is centripetal, 1 is chordal. Points with very uneven gaps show where each setting breaks or holds.",
  section: "d3-shape",
  tags: ["curveCatmullRom","curveCatmullRom.alpha","curveCatmullRomOpen","line.curve"],
  docs: [
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
