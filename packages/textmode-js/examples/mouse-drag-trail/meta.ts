// textmode-js example: Mouse drag trail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mouse drag trail',
  summary:
    'mouseDragged() receives each pointer position while a button is held, and the sketch leaves a short trail of fading stars at those cells.',
  section: 'Input Events',
  tags: ['mouseDragged', 'position'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/mouseDragged.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
