// quickdraw example: Read-only Board
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Read-only Board",
  summary:
    "A board created with readonly: true ignores a scripted pen, then editor.setReadonly(false) hands it back and the same stroke draws. A toggle flips it, and the toolbar is shown again by ui.setHidden.",
  section: "Plain JavaScript",
  tags: ["readonly", "setReadonly", "ui.setHidden"],
  docs: [
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/editor.js",
    "repo/packages/core/src/index.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
