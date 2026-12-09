// niivue example: Remove Listeners Together
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remove Listeners Together',
  summary:
    'One AbortController can be the signal of many listeners: calling abort() removes all of them at once. Here two listeners paint two trails until you press Stop.',
  section: 'Events',
  tags: ['AbortController', 'addEventListener', 'signal', 'abort'],
  docs: [
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
