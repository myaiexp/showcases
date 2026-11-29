// charming example: Triangles from three corners
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Triangles from three corners",
  summary:
    "cm.triangle takes its three corners as (x, y), (x1, y1) and (x2, y2), so every datum computes all six numbers. A fan of triangles turns around a centre, each wedge's corners derived from its index and a slowly turning angle.",
  section: "Shape",
  tags: ["cm.triangle", "x1", "y1", "x2", "y2", "fill"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
