// charming example: Data to shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Data to shapes",
  summary:
    "The whole idea of Charming in one drawing. A root flow gets a renderer, data binds a list of angles, append draws one circle per angle with x, y, r and fill computed from it, two transforms map the values onto the canvas, and render paints the frame. Each frame appends the same flow again with a drifting petal count, because a render forgets what it drew.",
  section: "Flow",
  tags: ["cm.flow", "flow.renderer", "flow.data", "flow.append", "flow.render", "cm.mapPosition", "cm.mapAttrs"],
  docs: ["repo/docs/flow.md", "repo/docs/get-started.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
