// univer example: Crosshair highlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Crosshair highlight",
  summary: "setCrosshairHighlightEnabled(true) tints the row and column of the selected cell; getCrosshairHighlightEnabled() reads it. The card moves the selection around with it on, then off.",
  section: "Watermark and crosshair",
  tags: ['setCrosshairHighlightEnabled', 'getCrosshairHighlightEnabled', 'UniverSheetsCrosshairHighlightPlugin', 'activate'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/crosshair-highlighting-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
