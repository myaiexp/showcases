// textmode-js example: Keyboard polling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keyboard polling',
  summary:
    'isKeyPressed() inside draw() moves a glyph while the arrow keys are held, and t.pressedKeys lists what is down. Polling suits held keys better than the one-shot events.',
  section: 'Input Events',
  tags: ['isKeyPressed', 'pressedKeys'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/isKeyPressed.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
