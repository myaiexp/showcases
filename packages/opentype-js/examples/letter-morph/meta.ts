// opentype-js example: Letter morph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Letter morph',
  summary:
    'Abril Fatface’s digits melt into one another: Glyph.getPath gives each outline, whose contours are resampled to equal point counts and blended, holes growing and closing as they go.',
  section: 'Highlights',
  tags: ['Font.charToGlyph', 'Glyph.getPath', 'Path.commands'],
  docs: ['repo/README.md', 'repo/src/glyph.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
