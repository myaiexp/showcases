// textmode-js example: Parallax font layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parallax font layers',
  summary:
    'A night scene from three layers with three font sizes: big cells for slow far hills, half-size cells for a faster city skyline with lit windows, and tiny cells for slanted rain blended additively on top. Each layer keeps its own grid, so the same scene mixes three resolutions of text.',
  section: 'Highlights',
  tags: ['layers.add', 'fontSize', 'blendMode', 'BLEND_ADDITIVE', 'opacity', 'layer.draw', 'show/hide'],
  docs: ['repo/docs/layers-and-compositing.md', 'repo/docs/grid-and-coordinates.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
