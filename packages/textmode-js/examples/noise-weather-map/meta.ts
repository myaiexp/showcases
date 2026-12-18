// textmode-js example: Noise weather map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise weather map',
  summary:
    'Three-dimensional noise sampled per cell and scrolled by time, drawn like a weather radar: the same value picks a glyph from a 23-step glyph ramp and a hue from blue to red, in HSB colour mode. Octaves set through noiseDetail change how ragged the fronts are; noiseSeed redraws the map.',
  section: 'Highlights',
  tags: ['noise', 'noiseSeed', 'noiseDetail', 'createGlyphRamp', 'ramp.at', 'colorMode', 'constrain', 'map'],
  docs: ['repo/docs/randomness-math-vectors-and-noise.md', 'repo/docs/text-and-glyph-ramps.md', 'repo/docs/characters-and-colors.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
