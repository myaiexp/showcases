// textmode-js example: Noise to glyphs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise to glyphs',
  summary:
    'A drifting 3D noise field becomes characters through ramp.at(). A selector swaps the ramp between fine ASCII, a sparse five-glyph ramp and binary, with the field unchanged.',
  section: 'Text and Glyph Ramps',
  tags: ['createGlyphRamp', 'at', 'noise'],
  docs: ['repo/docs/text-and-glyph-ramps.md', 'repo/api/textmode.js/classes/Textmodifier/methods/createGlyphRamp.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noise.md', 'repo/api/textmode.js/classes/TextmodeGlyphRamp.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
