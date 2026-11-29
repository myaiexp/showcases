// party-js example: drag and terminal velocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'drag and terminal velocity',
  summary:
    'Three streams fall under gravity(800) with drag(800 / v). A probe behavior reads each stream\'s fall speed and the readout settles at the terminal velocity gravity / rate.',
  section: 'Behaviors',
  tags: ['gravity', 'drag', 'Behavior'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/drag.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
