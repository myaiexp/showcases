// opentype-js example: Use as a web font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Use as a web font',
  summary:
    'A crafted font saved with toArrayBuffer, handed to new FontFace and added to document.fonts, then used by ordinary HTML text you can edit.',
  section: 'Saving',
  tags: ['Font.toArrayBuffer', 'FontFace', 'document.fonts'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
