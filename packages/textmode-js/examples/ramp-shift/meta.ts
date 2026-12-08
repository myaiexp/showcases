// textmode-js example: Shifted ramps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shifted ramps',
  summary:
    'ramp.shift() returns a rotated copy of a hex-digit ramp, so a stable gradient of values cycles through the glyph vocabulary. A slider sets how far it shifts each frame.',
  section: 'Text and Glyph Ramps',
  tags: ['createGlyphRamp', 'shift', 'at', 'frameCount'],
  docs: ['repo/docs/text-and-glyph-ramps.md', 'repo/api/textmode.js/classes/Textmodifier/methods/createGlyphRamp.md', 'repo/api/textmode.js/classes/TextmodeGlyphRamp.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
