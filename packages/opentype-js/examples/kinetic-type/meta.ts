// opentype-js example: Kinetic type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kinetic type',
  summary:
    'Every letter of a Changa headline sits on its own spring, scattering, tilting and squashing away from the pointer: Font.getPaths returns one positioned Path per glyph, and getBoundingBox gives each its pivot.',
  section: 'Highlights',
  tags: ['Font.getPaths', 'Path.getBoundingBox', 'Path.draw', 'Path.fill'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
