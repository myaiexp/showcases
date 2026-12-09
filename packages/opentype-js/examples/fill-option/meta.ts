// opentype-js example: Fill option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fill option',
  summary:
    'The fill render option set per call: Font.getPaths honours it for each call, while the one Path Font.getPath returns keeps its black default.',
  section: 'Render Options',
  tags: ['fill', 'Font.getPaths', 'Font.getPath', 'Path.fill'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
