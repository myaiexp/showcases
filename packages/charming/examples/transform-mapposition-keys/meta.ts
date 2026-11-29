// charming example: mapPosition: keysX and keysY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapPosition: keysX and keysY",
  summary:
    "mapPosition only touches the attributes named in keysX and keysY, which default to x, x1 and y, y1. A triangle has a third corner at x2 and y2, so with the defaults two corners are mapped to pixels and the third stays in data units. Adding x2 and y2 to the keys fixes it; the example alternates.",
  section: "Transform",
  tags: ["cm.mapPosition", "keysX", "keysY", "cm.triangle"],
  docs: ["repo/docs/transform.md", "repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
