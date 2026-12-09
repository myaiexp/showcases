// blockly example: Positioned Minimap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Positioned Minimap",
  summary: "A minimap in the corner of the workspace mirrors the whole program and shows the visible area. Drag the workspace or zoom and the viewport rectangle follows.",
  section: "Workspace Plugins",
  tags: ["@blockly/workspace-minimap","PositionedMinimap","init","dispose"],
  docs: [
    "repo/packages/plugins/workspace-minimap/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
