// party-js example: twinkle options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'twinkle options',
  summary:
    'Dull four-pointed stars glint under twinkle({ glints, length, size, brightness }). Four sliders set how often, how long, how much they grow and how far they flash towards white.',
  section: 'Behaviors',
  tags: ['twinkle', 'TwinkleOptions'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/twinkle.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
