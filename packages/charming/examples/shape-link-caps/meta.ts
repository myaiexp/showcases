// charming example: Link end caps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Link end caps",
  summary:
    "cm.link draws a straight line from (x, y) to (x1, y1). strokeCap decides how its ends finish, butt, round or square, and the doc's three-row comparison is drawn here with guide lines at the true end points so the cap overhang shows. The line lengths breathe so you can see the caps follow the ends.",
  section: "Shape",
  tags: ["cm.link", "strokeCap", "strokeWidth", "x1", "y1"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
