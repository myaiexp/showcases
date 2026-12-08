// tegaki example: Timing Hook: Sweep
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Timing Hook: Sweep",
  summary:
    "Because timing sees where every stroke is, it can schedule by position. This plugin starts each stroke by the centre of its bounding box, so the text appears in a sweep across the line, and the select turns the sweep around or down the page.",
  section: "Writing plugins",
  tags: ["timing","StrokePath.bounds","duration"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
