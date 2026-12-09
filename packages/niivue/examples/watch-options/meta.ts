// niivue example: Watch Option Changes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Watch Option Changes',
  summary:
    'watchOptsChanges calls your function with the name, new value and old value whenever any entry of nv.opts changes. Identical writes are ignored, and unwatchOptsChanges stops it.',
  section: 'Options',
  tags: ['watchOptsChanges', 'unwatchOptsChanges', 'opts', 'onOptsChange'],
  docs: ['repo/packages/docs/docs/options.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
