// quickdraw example: Editor Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Editor Events",
  summary:
    "A live log of editor.on events (tool, theme, grid, selection, camera, history, styles) while a hand picks tools, restyles a selection, switches grid and theme, zooms and undoes.",
  section: "Plain JavaScript",
  tags: ["editor.on", "tool", "theme", "grid", "selection", "camera", "history", "styles"],
  docs: [
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
