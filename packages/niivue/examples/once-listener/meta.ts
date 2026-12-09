// niivue example: A Listener That Runs Once
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Listener That Runs Once',
  summary:
    'addEventListener with { once: true } removes the listener after its first call. Here the first crosshair move drops a marker and later moves do nothing.',
  section: 'Events',
  tags: ['addEventListener', 'once', 'locationChange'],
  docs: [
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
