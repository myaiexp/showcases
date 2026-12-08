// textmode-js example: Grid distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grid distortion',
  summary:
    'Waves of per-column widths and per-row heights are fed to the gridDistortion filter, so the character cells themselves swell and shrink as a wave passes through the scene. A slider scales how strongly the factors act.',
  section: 'Filters',
  tags: ['filter', 'gridDistortion', 'widthFactors', 'heightFactors', 'TextmodeGrid'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
