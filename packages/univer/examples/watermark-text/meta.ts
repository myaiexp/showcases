// univer example: Text watermark
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Text watermark",
  summary: "univerAPI.addWatermark('text', config) tiles text over the sheet with a font size, colour, rotation, spacing and opacity; deleteWatermark() removes it. The card changes the text and angle.",
  section: "Watermark and crosshair",
  tags: ['addWatermark', 'deleteWatermark', 'UniverWatermarkPlugin', 'IWatermarkTypeEnum'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/watermark-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
