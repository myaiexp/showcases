// textmode-js example: Pointer lock
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer lock',
  summary:
    'movedX and movedY give the pointer\'s change per frame, and requestPointerLock() lets a reticle move without hitting the canvas edge. Click to lock, Esc or the button to release; the sketch releases the lock on cleanup.',
  section: 'Input Events',
  tags: ['requestPointerLock', 'exitPointerLock', 'movedX', 'movedY'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/requestPointerLock.md', 'repo/api/textmode.js/classes/Textmodifier/methods/exitPointerLock.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
