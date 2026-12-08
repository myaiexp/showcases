// textmode-js example: Chromatic aberration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chromatic aberration',
  summary:
    'A scene of glowing glyph shapes with its colour channels split apart by the chromaticAberration filter. Sliders set the separation in pixels and the direction as an angle, passed as a [x, y] vector.',
  section: 'Filters',
  tags: ['filter', 'chromaticAberration', 'amount', 'direction'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
