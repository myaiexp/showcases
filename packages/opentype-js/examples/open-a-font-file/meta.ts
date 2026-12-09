// opentype-js example: Open a font file
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Open a font file',
  summary:
    'The README’s <input type=file> route: pick a TTF, OTF or WOFF from disk, read it with files[0].arrayBuffer() and parse it; cards cycle the bundled fonts instead.',
  section: 'Loading',
  tags: ['opentype.parse', 'ArrayBuffer', 'input type=file'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
