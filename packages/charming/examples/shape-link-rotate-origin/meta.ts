// charming example: Link rotate and transformOrigin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Link rotate and transformOrigin",
  summary:
    "A link's rotate turns it clockwise in radians, around the point named by transformOrigin: its start, its centre or its end. Three identical links spin at the same rate, each pivoting on a different point, marked by a dot, with the unrotated link left as a faint guide.",
  section: "Shape",
  tags: ["cm.link", "rotate", "transformOrigin", "start", "center", "end"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
