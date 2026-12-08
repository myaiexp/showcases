// univer example: Image watermark
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Image watermark",
  summary: "addWatermark('image', config) tiles a picture over the sheet. The picture is drawn on a canvas and passed as a data URL; width, height, rotation and opacity are options.",
  section: "Watermark and crosshair",
  tags: ['addWatermark', 'IWatermarkTypeEnum', 'maintainAspectRatio', 'originRatio'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/watermark-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
