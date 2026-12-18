// paper-js showcase: Jigsaw workshop
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Jigsaw workshop',
  summary:
    'A dusk landscape drawn as vectors, rasterized, and cut into jigsaw pieces whose tabs are shared Bézier edges. Drag pieces home; they snap, lock, and the picture sweeps clean when you finish.',
  tags: ['Path', 'smooth', 'join', 'Gradient', 'SymbolDefinition', 'rasterize', 'clipped Group', 'Group#buffered', 'Tool', 'Tween', 'shadowBlur'],
  docs: [
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/content/08-Reference/Segment/class.txt',
    'repo/content/08-Reference/Gradient/class.txt',
    'repo/content/08-Reference/SymbolDefinition/class.txt',
    'repo/content/08-Reference/SymbolItem/class.txt',
    'repo/content/08-Reference/Raster/class.txt',
    'repo/content/08-Reference/Group/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/ToolEvent/class.txt',
    'repo/content/08-Reference/Tween/class.txt',
  ],
  added: '2026-12-18',
});
