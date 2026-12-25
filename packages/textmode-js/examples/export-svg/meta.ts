// textmode-js example: Export as SVG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export as SVG',
  summary:
    'toSVG() turns the base layer into vector paths made from the font’s outlines, shown here as an image beside the sketch. Switch between filled and stroked glyphs, change the stroke, and add the cell backgrounds.',
  section: 'Exporting',
  tags: ['toSVG', 'saveSVG', 'drawMode', 'strokeWidth', 'includeBackgroundRectangles'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toSVG.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveSVG.md',
    'repo/api/textmode.export.js/type-aliases/SVGExportOptions.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
