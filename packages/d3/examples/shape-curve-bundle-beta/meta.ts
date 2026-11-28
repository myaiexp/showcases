// d3 example: curveBundle.beta
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "curveBundle.beta",
  summary: "A bundle curve is a B-spline whose straightening is set by beta, from 0, which pulls the line to the chord between the ends, to 1, which is plain curveBasis. A fan of betas shows the transition between the two.",
  section: "d3-shape",
  tags: ["curveBundle","curveBundle.beta","line.curve","curveBasis"],
  docs: [
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
