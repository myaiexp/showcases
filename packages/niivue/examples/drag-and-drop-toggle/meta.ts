// niivue example: Drag and Drop Switch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag and Drop Switch',
  summary:
    'Dropping a file on the canvas loads it unless dragAndDropEnabled is false. Flip the option at any time with nv.opts.',
  section: 'Loading',
  tags: ['dragAndDropEnabled', 'opts'],
  docs: ['repo/packages/docs/docs/loading.mdx', 'repo/packages/docs/docs/options.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
