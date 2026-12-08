// quickdraw example: The Corner Mark
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Corner Mark",
  summary:
    "Two boards over one store: the left keeps the small Quickdraw mark (watermark: true), the right has none (watermark: false). A toggle hides the toolbar to show the mark stays.",
  section: "The corner mark",
  tags: ["watermark", "hideUi", "createQuickdraw"],
  docs: [
    "repo/apps/docs/content/watermark.mdx",
    "repo/apps/docs/content/core.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
