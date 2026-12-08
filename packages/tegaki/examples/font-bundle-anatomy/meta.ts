// tegaki example: Inside a Bundle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inside a Bundle',
  summary:
    'A bundle is a plain object: family names, metrics, line cap, a glyph map keyed by character, an optional map keyed by shaper glyph id and the OpenType features it was generated with; a select reads those fields off each of the thirteen bundles.',
  section: 'Fonts',
  tags: ['TegakiBundle', 'glyphData', 'features', 'unitsPerEm', 'lineCap'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/generating.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
