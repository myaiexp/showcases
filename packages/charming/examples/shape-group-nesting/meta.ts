// charming example: Nested groups: planets and moons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nested groups: planets and moons",
  summary:
    "A group translates and rotates everything appended inside it, and groups nest. The sun is a group at the centre; each planet is a rotated group of the sun with its circle at its orbit radius, and each moon is a rotated group inside its planet's group. Turning a parent carries all its children with it.",
  section: "Shape",
  tags: ["cm.group", "nested groups", "flow.data", "rotate", "x", "y"],
  docs: ["repo/docs/shape.md", "repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
