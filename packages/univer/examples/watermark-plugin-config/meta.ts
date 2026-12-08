// univer example: Watermark from plugin options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Watermark from plugin options",
  summary: "Passing textWatermarkSettings to UniverWatermarkPlugin through createUniver's plugins option shows a watermark from the start, with no Facade call; deleteWatermark() removes it.",
  section: "Watermark and crosshair",
  tags: ['UniverWatermarkPlugin', 'textWatermarkSettings', 'createUniver', 'plugins'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/watermark-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
