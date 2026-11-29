// charming example: Rotating a group of shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rotating a group of shapes",
  summary:
    "Shapes appended to a group are drawn once per datum of the group, in the group's own rotated and translated frame. Twelve groups share one centre and differ only in rotate; every shape inside is written for a single arm along the x axis, and the arms fan out into a bloom whose rotation speeds up and slows down.",
  section: "Shape",
  tags: ["cm.group", "rotate", "cm.rect", "cm.link"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
