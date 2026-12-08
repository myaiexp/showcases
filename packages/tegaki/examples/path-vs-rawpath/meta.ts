// tegaki example: path vs rawPath
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "path vs rawPath",
  summary:
    "A frame's path is the stroke after every plugin's geometry, and rawPath is the stroke as the bundle has it. With variationPlugin on, a dashed cyan line traces rawPath over the ink so you can see how far each glyph strayed; a slider scales the variation.",
  section: "Strokes and frames",
  tags: ["path","rawPath","variationPlugin","StrokePath"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
