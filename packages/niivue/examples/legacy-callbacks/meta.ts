// niivue example: Events and Legacy Callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Events and Legacy Callbacks',
  summary:
    'The older on... callback properties still work next to addEventListener, and when both are set the event listeners run first, then the callback. Here each paints its own colour so you can see both ran.',
  section: 'Events',
  tags: ['onLocationChange', 'addEventListener', 'locationChange'],
  docs: [
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
