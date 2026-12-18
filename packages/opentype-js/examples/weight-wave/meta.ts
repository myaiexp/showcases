// opentype-js example: Weight wave
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Weight wave',
  summary:
    'One word, every weight at once: each letter of Changa is drawn at its own point on the variable wght axis, rolling from ExtraLight to ExtraBold in a wave.',
  section: 'Highlights',
  tags: ['Font.variation', 'VariationManager.getTransform', 'Glyph.getPath', 'variation', 'fvar'],
  docs: ['repo/README.md', 'repo/src/variation.mjs', 'repo/src/variationprocessor.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
