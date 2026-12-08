// textmode-js example: Glyph ramp with a range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glyph ramp with a range',
  summary:
    'createGlyphRamp() orders characters from light to dense, and ramp.at(value, min, max) maps a sine wave from a chosen range onto them. Narrowing the range clamps the extremes to the end glyphs.',
  section: 'Text and Glyph Ramps',
  tags: ['createGlyphRamp', 'TextmodeGlyphRamp', 'at', 'characters', 'length'],
  docs: ['repo/docs/text-and-glyph-ramps.md', 'repo/api/textmode.js/classes/Textmodifier/methods/createGlyphRamp.md', 'repo/api/textmode.js/classes/TextmodeGlyphRamp.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
