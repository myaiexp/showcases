// textmode-js example: Touch gestures
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Touch gestures',
  summary:
    'tap(), doubleTap(), longPress(), swipe(), pinch() and rotateGesture() handlers mark where they fire and drive a block\'s scale and angle, while t.touches shows live fingers. It needs a touch screen; the card animates the same state.',
  section: 'Input Events',
  tags: ['touches', 'tap', 'doubleTap', 'longPress', 'swipe', 'pinch', 'rotateGesture'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/tap.md', 'repo/api/textmode.js/classes/Textmodifier/methods/doubleTap.md', 'repo/api/textmode.js/classes/Textmodifier/methods/longPress.md', 'repo/api/textmode.js/classes/Textmodifier/methods/swipe.md', 'repo/api/textmode.js/classes/Textmodifier/methods/pinch.md', 'repo/api/textmode.js/classes/Textmodifier/methods/rotateGesture.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
