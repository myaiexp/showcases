// d3 example: Brushing a timeline to focus it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brushing a timeline to focus it',
  summary:
    'Four years of a daily series as an overview strip under a detail chart. Drag a window on the overview with brushX and the detail chart’s time scale takes the brushed dates; cards slide the window with brush.move in a transition.',
  section: 'Highlights',
  tags: ['brushX', 'brush.extent', 'brush.move', 'brush.on', 'scaleUtc', 'scale.invert', 'area', 'curveMonotoneX', 'axisBottom', 'utcMonth', 'bisector', 'bisector.left', 'bisector.right'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-brush.md',
    'repo/docs/d3-scale/time.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-shape/area.md',
    'repo/docs/d3-shape/curve.md',
    'repo/docs/d3-axis.md',
    'repo/docs/d3-time.md',
    'repo/docs/d3-array/bisect.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
