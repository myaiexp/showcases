// textmode-js example: Easing curves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Easing curves',
  summary:
    'ease() reshapes a looping 0 to 1 progress, and lerp() turns it into a position. One row per curve, or a selector for a single one, shows how back, elastic and bounce curves overshoot.',
  section: 'Animation and Timing',
  tags: ['ease', 'lerp', 'inOutCubic', 'outBounce', 'outElastic', 'inBack'],
  docs: ['repo/docs/animation-and-timing.md', 'repo/api/textmode.js/classes/Textmodifier/methods/ease.md', 'repo/api/textmode.js/classes/Textmodifier/methods/lerp.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
