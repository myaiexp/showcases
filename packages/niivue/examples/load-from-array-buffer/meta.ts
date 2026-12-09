// niivue example: Load From an ArrayBuffer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load From an ArrayBuffer',
  summary:
    'When the bytes of a file are already in memory, loadFromArrayBuffer(buffer, name) parses them; the extension of name selects the format.',
  section: 'Loading',
  tags: ['loadFromArrayBuffer', 'ArrayBuffer', 'setColormap'],
  docs: ['repo/packages/docs/docs/loading.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
