// tegaki example: Outline Hook with Geometry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Outline Hook with Geometry",
  summary:
    "With clip-to-text on, ink is cut to the letter outlines, so a plugin that moves the ink must move the outline too. The same wave is applied by geometry in both panes, and only the right pane's plugin also runs it through the outline hook.",
  section: "Writing plugins",
  tags: ["outline","geometry","quality.clipText"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
