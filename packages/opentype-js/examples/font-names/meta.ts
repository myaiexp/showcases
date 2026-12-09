// opentype-js example: Font names
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Font names',
  summary:
    'The naming options given to new Font (designer, license, version, description, copyright…) read back from font.names after toArrayBuffer and parse.',
  section: 'Saving',
  tags: ['FontOptions', 'Font.names', 'Font.getEnglishName', 'Font.toArrayBuffer'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
