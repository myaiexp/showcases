// quickdraw example: Tool Keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tool Keys",
  summary:
    "A hand presses D, I, E, K, A, L, G, O, R and V on the board and the active tool follows each key, with a mark made by each one. Text and note keys are left out.",
  section: "Keyboard shortcuts",
  tags: ["keyboard", "editor.tool", "setTool", "setGeoKind"],
  docs: [
    "repo/apps/docs/content/shortcuts.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
