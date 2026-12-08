// tegaki example: Shaper On or Off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shaper On or Off',
  summary:
    'With the harfbuzz shaper registered, an engine lays out Caveat\'s ligatures such as ffi and contextual alternates; shaper false on a second engine writes the same text from the plain character-to-glyph path, and a readout compares the two timelines.',
  section: 'Shaping and scripts',
  tags: ['shaper', 'shaper false', 'ligatures', 'contextual alternates', 'harfbuzz'],
  docs: [
    'repo/packages/website/src/content/docs/guides/shaping.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
