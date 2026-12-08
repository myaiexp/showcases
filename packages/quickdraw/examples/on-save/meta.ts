// quickdraw example: Intercept the Save
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Intercept the Save",
  summary:
    "The onSave option receives the PNG blob and the background flag instead of a download. Exports from the board menu (and from the buttons) are collected into a strip under the board.",
  section: "Exporting images",
  tags: ["onSave", "exportImage", "createQuickdraw"],
  docs: [
    "repo/apps/docs/content/export-images.mdx",
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/ui.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
