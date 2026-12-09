// blockly example: Zoom to Fit Button
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom to Fit Button",
  summary: "A button next to the zoom controls scales and scrolls the workspace so every block is visible at once. The card scatters blocks far apart and then fits them.",
  section: "Workspace Plugins",
  tags: ["@blockly/zoom-to-fit","ZoomToFitControl","init","position"],
  docs: [
    "repo/packages/plugins/zoom-to-fit/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
