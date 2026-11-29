// charming example: mapPosition: padding and reverse
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapPosition: padding and reverse",
  summary:
    "mapPosition maps every x to the renderer's width and every y to its height, using the data's own extent. padding keeps the shapes away from the edges, and reverseX and reverseY flip an axis, which you need for y so that larger values sit higher. A wave is drawn through each combination in turn.",
  section: "Transform",
  tags: ["cm.mapPosition", "padding", "reverseX", "reverseY"],
  docs: ["repo/docs/transform.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
