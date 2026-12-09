// opentype-js example: OS/2 weight, width and flags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'OS/2 weight, width and flags',
  summary:
    'tables.os2 usWeightClass, usWidthClass and fsSelection decoded with the Font’s usWeightClasses, usWidthClasses and fsSelectionValues maps, font by font.',
  section: 'Font Tables',
  tags: ['Font.tables.os2', 'usWeightClass', 'usWidthClass', 'fsSelection'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/tables/os2.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
