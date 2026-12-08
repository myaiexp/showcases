// textmode-js example: Noise detail and seed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise detail and seed',
  summary:
    'A glyph-ramped noise field whose character changes with noiseDetail(octaves, falloff) and noiseSeed(). Octave and falloff sliders and a seed selector reshape the same field.',
  section: 'Randomness and Noise',
  tags: ['noise', 'noiseDetail', 'noiseSeed', 'createGlyphRamp'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noise.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noiseDetail.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noiseSeed.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
