// textmode-js example: Mouse wheel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mouse wheel',
  summary:
    'mouseScrolled() reports a wheel delta, which here pans a band of hex digits up and down. The caption shows the accumulated offset.',
  section: 'Input Events',
  tags: ['mouseScrolled', 'delta'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/mouseScrolled.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
