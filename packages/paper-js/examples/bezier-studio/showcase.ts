// paper-js showcase: Bézier studio
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Bézier studio',
  summary:
    'A small vector editor on a paper artboard: pen out curves, drag points and handles, stamp shapes, combine them with booleans, smooth and simplify, undo, and export the page as SVG.',
  tags: ['Tool', 'hitTest', 'Segment', 'handles', 'selected', 'unite', 'subtract', 'intersect', 'exclude', 'divide', 'smooth', 'simplify', 'exportJSON', 'importJSON', 'exportSVG', 'KeyEvent'],
  docs: [
    'repo/content/07-Tutorials/04-Interaction/01-Creating Mouse Tools/tutorial.txt',
    'repo/content/07-Tutorials/04-Interaction/02-Mouse Tool Events/tutorial.txt',
    'repo/content/07-Tutorials/04-Interaction/04-Keyboard Interaction/tutorial.txt',
    'repo/content/07-Tutorials/03-Paths/04-Smoothing, Simplifying & Flattening/tutorial.txt',
    'repo/content/08-Reference/Tool/class.txt',
    'repo/content/08-Reference/ToolEvent/class.txt',
    'repo/content/08-Reference/KeyEvent/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/Path/class.txt',
    'repo/content/08-Reference/PathItem/class.txt',
    'repo/content/08-Reference/Segment/class.txt',
    'repo/content/08-Reference/HitResult/class.txt',
    'repo/content/08-Reference/Project/class.txt',
  ],
  added: '2026-12-18',
});
