// paper-js showcase: Stained glass
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Stained glass',
  summary:
    'An arched window of jewel-coloured glass. Drag a glass cutter across it and every pane the line crosses splits in two along it; each new piece takes a neighbouring hue and a fresh elliptical sheen, and a screen-blended sun drifts over the lead. Tap a pane to recolour it, undo, or start again.',
  tags: ['intersect', 'subtract', 'getIntersections', 'Gradient', 'Color#aspect', 'blendMode', 'outline', 'hitTest', 'clipMask', 'Tool', 'onFrame'],
  docs: [
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/CompoundPath/class.txt',
    'repo/content/08-Reference/Color/class.txt',
    'repo/content/08-Reference/Gradient/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/Group/class.txt',
    'repo/content/08-Reference/HitResult/class.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/ToolEvent/class.txt',
  ],
  added: '2026-12-18',
});
