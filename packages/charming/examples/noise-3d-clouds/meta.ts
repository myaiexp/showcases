// charming example: Three-dimensional noise: drifting clouds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Three-dimensional noise: drifting clouds",
  summary:
    "The third coordinate of a noise function is a free dimension, and sweeping it with time makes a texture evolve smoothly instead of jumping. Each cell samples noise(x, y, z) with z advancing every frame, and a mapAttrs ramp that goes from sky blue to white turns the high values into cloud.",
  section: "Noise",
  tags: ["cm.noise", "3D noise", "cm.rect", "cm.mapAttrs"],
  docs: ["repo/docs/noise.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
