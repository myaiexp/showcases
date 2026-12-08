// quickdraw example: createQuickdraw Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "createQuickdraw Options",
  summary:
    "Every createQuickdraw option as a control: theme, grid, readonly, hideUi, themeToggle, gridControl and watermark. Each change destroys the board and builds a new one over the same store, so the drawing stays.",
  section: "Plain JavaScript",
  tags: ["createQuickdraw", "store", "theme", "grid", "readonly", "hideUi", "themeToggle", "gridControl", "watermark", "camera"],
  docs: [
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/index.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
