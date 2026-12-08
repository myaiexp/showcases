// textmode-js example: Flip, invert and rotate a source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flip, invert and rotate a source',
  summary:
    'A painted portrait is converted to characters, with switches for invert, flipX and flipY and a slider for charRotation. The transforms are applied to the generated glyph cells, so the picture is untouched and the effect is visible in the characters themselves.',
  section: 'Media Sources',
  tags: ['invert', 'flipX', 'flipY', 'charRotation', 'TextmodeSource'],
  docs: ['repo/docs/media-sources.md', 'repo/docs/media-conversion.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
