// textmode-js example: CRT monitor filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CRT monitor filter',
  summary:
    'The crtMattias filter bends the scene like a curved tube and adds crawling scanlines, blur, vignette and grain. The time option is fed from the sketch clock, and sliders change the curvature and scan speed.',
  section: 'Filters',
  tags: ['filter', 'crtMattias', 'curvature', 'scanSpeed', 'time'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
