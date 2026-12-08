// textmode-js example: Polling the mouse
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polling the mouse',
  summary:
    't.mouse, t.pmouse, movedX, movedY and mouseIsPressed read inside draw() join the previous and current pointer cells with a line. Outside the grid the coordinates are infinite, which the sketch checks for.',
  section: 'Input Events',
  tags: ['t.mouse', 'pmouse', 'movedX', 'movedY', 'mouseIsPressed'],
  docs: ['repo/docs/event-handling.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
