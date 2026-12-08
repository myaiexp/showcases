// quickdraw example: Destroy and Remount
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Destroy and Remount",
  summary:
    "board.destroy() removes a board completely, and a new createQuickdraw on the same store brings the drawing straight back. Destroy and Remount buttons, with the store record count while no board exists.",
  section: "Plain JavaScript",
  tags: ["destroy", "createQuickdraw", "store"],
  docs: [
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/index.js",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
