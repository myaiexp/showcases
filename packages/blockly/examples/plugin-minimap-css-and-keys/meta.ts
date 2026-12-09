// blockly example: Minimap Sized by CSS and Pan Step
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Minimap Sized by CSS and Pan Step",
  summary: "The unpositioned Minimap is placed by your own CSS class, and setKeyboardPanStep sets how far the arrow keys pan the main workspace while the minimap has focus.",
  section: "Workspace Plugins",
  tags: ["@blockly/workspace-minimap","Minimap","setKeyboardPanStep","getKeyboardPanStep","blockly-minimap"],
  docs: [
    "repo/packages/plugins/workspace-minimap/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
