// tegaki example: Catch Up Off and On
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Catch Up Off and On',
  summary:
    'The same simulated stream feeds two engines at the same base speed, one with catchUp 0 and one with catchUp 1; the readout shows how many seconds of writing each is behind the text that has arrived.',
  section: 'Streaming',
  tags: ['catchUp', 'time', 'uncontrolled', 'streaming', 'engine.update'],
  docs: [
    'repo/packages/website/src/content/docs/guides/streaming.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
