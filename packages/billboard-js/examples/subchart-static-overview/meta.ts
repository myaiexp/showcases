// billboard-js example: Static Overview Subchart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Overview Subchart',
  summary:
    'subchart.brush.enabled false turns the subchart into a plain overview with no brush, and subchart.grid.focus shows the hovered x in it.',
  section: 'Zoom & Subchart',
  tags: ['subchart.brush.enabled', 'subchart.grid.focus', 'subchart.size.height'],
  docs: [
    'repo/src/config/Options/interaction/subchart.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
