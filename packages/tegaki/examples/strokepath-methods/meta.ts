// tegaki example: StrokePath: pointAt, slice, bounds, map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "StrokePath: pointAt, slice, bounds, map",
  summary:
    "A StrokePath is a polyline whose points carry x, y, width and draw progress t. This one is built by hand, and a canvas shows what pointAt(t), slice(0, t), bounds() and map() return for it as you move t.",
  section: "Helpers",
  tags: ["StrokePath","pointAt","slice","bounds","map","length"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
