// textmode-js example: Conversion stack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Conversion stack',
  summary:
    'A portrait is converted with conversions(): three brightness bands, each with its own glyphs and fixed glyph and cell colours, drawn as separate passes. A menu shows the full stack or one band at a time, and a button calls clearConversions() to return to a single pass.',
  section: 'Media Conversion',
  tags: ['conversions', 'clearConversions', 'TextmodeConversionStep', 'brightnessStart', 'brightnessEnd'],
  docs: ['repo/docs/media-conversion.md', 'repo/api/textmode.js/namespaces/media/classes/TextmodeSource/methods/conversions.md', 'repo/api/textmode.js/namespaces/conversion/interfaces/TextmodeConversionStep.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
