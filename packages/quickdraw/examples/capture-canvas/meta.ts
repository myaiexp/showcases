// quickdraw example: Capture Canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Capture Canvas',
  summary:
    'setCaptureCanvas hands the editor a canvas of our own to keep fed with clean board pixels, the source a recording would stream. Selecting shapes frames them on the board only, and renderCaptureTick repaints the capture canvas every frame.',
  section: 'Engine exports',
  tags: ['setCaptureCanvas', 'renderCaptureTick', 'captureStream', 'canvas'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
