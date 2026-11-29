// charming example: A composite shape: lollipops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A composite shape: lollipops",
  summary:
    "A shape can be any function that receives the flow and the evaluated option values and appends built-in shapes. The lollipop composite appends a stick link, a head circle and a label for every datum, and because transforms act on the values before they reach it, mapPosition scales its x, y and y1 like a built-in shape's.",
  section: "Shape",
  tags: ["composite shape", "cm.link", "cm.circle", "cm.text", "cm.mapPosition", "flow.append"],
  docs: ["repo/docs/shape.md", "repo/docs/transform.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
