// quickdraw example: Camera Keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera Keys",
  summary:
    "Camera shortcuts pressed in turn: ⌘+ and ⌘− zoom around the centre, ⇧0 returns to 100% and ⇧1 zooms to fit, with the live zoom percentage and camera values.",
  section: "Keyboard shortcuts",
  tags: ["keyboard", "zoomAt", "fitContent", "camera"],
  docs: [
    "repo/apps/docs/content/shortcuts.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
