// charming example: Two-dimensional noise texture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two-dimensional noise texture",
  summary:
    "Passing two coordinates samples noise across a plane, and a grid of cells each sampling their own point makes a texture. The noise coordinates are the cell position multiplied by a zoom factor; the zoom breathes in and out so the pattern grows and shrinks, and mapAttrs turns the 0 to 1 values into a marble-like colour ramp.",
  section: "Noise",
  tags: ["cm.noise", "cm.rect", "cm.mapAttrs", "interpolate", "2D noise"],
  docs: ["repo/docs/noise.md", "repo/docs/transform.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
