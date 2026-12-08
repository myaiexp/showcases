// billboard-js example: Subchart Brush Callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Subchart Brush Callback',
  summary:
    'subchart.onbrush receives the x domain of the brush each time it moves, so other parts of a page can follow the selected range.',
  section: 'Zoom & Subchart',
  tags: ['subchart.onbrush', 'chart.subchart'],
  docs: [
    'repo/src/config/Options/interaction/subchart.ts',
    'repo/src/Chart/api/subchart.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
