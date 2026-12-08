// univer example: Anchor types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Anchor types",
  summary: "setAnchorType decides what an image does when its cells change: Position moves it with them, Both also resizes it, None leaves it fixed. The card widens a column under three images, one per anchor.",
  section: "Images",
  tags: ['setAnchorType', 'SheetDrawingAnchorType', 'setColumnWidths', 'newOverGridImage'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/images-md.md',
    'pages/docs-univer-ai/reference/facade/over-grid-image-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
