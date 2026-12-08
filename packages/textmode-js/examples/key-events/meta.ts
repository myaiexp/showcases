// textmode-js example: Key events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Key events',
  summary:
    'keyPressed(), keyTyped() and keyReleased() append their payload to a log, while lastKeyPressed, lastKeyReleased and modifierState show the polled state. The key fields shown are key, keyCode and shiftKey.',
  section: 'Input Events',
  tags: ['keyPressed', 'keyTyped', 'keyReleased', 'lastKeyPressed', 'lastKeyReleased', 'modifierState'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/keyPressed.md', 'repo/api/textmode.js/classes/Textmodifier/methods/keyTyped.md', 'repo/api/textmode.js/classes/Textmodifier/methods/keyReleased.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
