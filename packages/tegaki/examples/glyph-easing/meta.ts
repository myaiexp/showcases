// tegaki example: Glyph Easing Functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph Easing Functions",
  summary:
    "timing.glyphEasing bends the time inside each letter's slot, so all its strokes speed up or slow down together. Three panes pass a function each: linear, a smoothstep ease-in-out and a stepped stutter.",
  section: "Timeline",
  tags: ["timing","glyphEasing"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
