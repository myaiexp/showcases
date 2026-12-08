// tegaki example: Paint Past the Letters: unclipped
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Paint Past the Letters: unclipped",
  summary:
    "With clip-to-text on, ink is cut to the letter shapes. Passing a stroke on with ctx set to stroke.unclipped paints it on a layer the clip leaves alone, so this plugin's wide highlighter marker spills past the letters while the ink stays clipped.",
  section: "Writing plugins",
  tags: ["paint","unclipped","quality.clipText"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
