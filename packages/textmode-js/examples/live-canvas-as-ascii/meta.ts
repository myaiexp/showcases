// textmode-js example: Live canvas as ASCII
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live canvas as ASCII',
  summary:
    'An ordinary 2D canvas animation of glowing orbs is read back every frame as coloured ASCII. createTexture wraps the canvas, characters sets the brightness ramp and sampled char colours keep the orb hues; the full view shows the source canvas beside it and swaps ramps, inversion and flipping.',
  section: 'Highlights',
  tags: ['createTexture', 'image', 'characters', 'charColorMode', 'cellColorMode', 'invert', 'flipX'],
  docs: ['repo/docs/media-sources.md', 'repo/docs/media-conversion.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
