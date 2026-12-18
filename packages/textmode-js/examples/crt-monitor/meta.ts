// textmode-js example: CRT monitor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CRT monitor',
  summary:
    'A green-phosphor boot log types itself out and a cube starts spinning, then the whole frame goes through the filters add-on: bloom as a global filter and the curved crtMattias screen in finalDraw. Toggle either filter off to see the plain textmode output underneath.',
  section: 'Highlights',
  tags: ['FiltersPlugin', 'filter', 'bloom', 'crtMattias', 'finalDraw', 'print', 'box'],
  docs: ['repo/docs/filters.md', 'repo/api/textmode.filters.js/interfaces/BloomOptions.md', 'repo/api/textmode.filters.js/interfaces/CrtMattiasOptions.md', 'repo/docs/text-and-glyph-ramps.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
