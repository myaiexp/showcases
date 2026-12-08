// textmode-js example: Mouse click events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mouse click events',
  summary:
    'mousePressed(), mouseReleased(), mouseClicked() and doubleClicked() each stamp a different glyph where they fire, and a log lists the order they arrive in. A single click produces press, release and click; a double-click adds doubleClicked.',
  section: 'Input Events',
  tags: ['mousePressed', 'mouseReleased', 'mouseClicked', 'doubleClicked'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/mousePressed.md', 'repo/api/textmode.js/classes/Textmodifier/methods/mouseReleased.md', 'repo/api/textmode.js/classes/Textmodifier/methods/mouseClicked.md', 'repo/api/textmode.js/classes/Textmodifier/methods/doubleClicked.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
