// tegaki example: groupStrokes: Text, Lines, Words
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "groupStrokes: Text, Lines, Words",
  summary:
    "groupStrokes(strokes, by, fontSize) gathers placed strokes into the whole text, its lines or its words, each with an ink box, a baseline and left and right ends. An overlay outlines every group it returns, and a select switches between the three groupings.",
  section: "Helpers",
  tags: ["groupStrokes","StrokeGroup","StrokeGroupBy"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/plugins/groups.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
