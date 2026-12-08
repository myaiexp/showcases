// textmode-js example: on, off and once
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'on, off and once',
  summary:
    'Three listeners on the same mousePressed event: one from on() whose disposer can be called, one named handler removed with off(), and one from once() that fires a single time. Counters show which are still listening.',
  section: 'Input Events',
  tags: ['on', 'off', 'once', 'mousePressed'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/on.md', 'repo/api/textmode.js/classes/Textmodifier/methods/off.md', 'repo/api/textmode.js/classes/Textmodifier/methods/once.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
