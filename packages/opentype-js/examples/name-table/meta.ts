// opentype-js example: Name table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Name table',
  summary:
    'Every record of font.names for a font, as parsed from its name table: copyright, family, version, designer, licence and more; the select switches fonts.',
  section: 'Font Tables',
  tags: ['Font.names', 'name table', 'Font.getEnglishName'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/tables/name.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
