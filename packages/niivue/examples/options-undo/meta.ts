// niivue example: Undo for Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Undo for Options',
  summary:
    'A change history built on watchOptsChanges: every option change is pushed on a stack, and Undo pauses the watcher, restores the old value and starts watching again.',
  section: 'Options',
  tags: ['watchOptsChanges', 'unwatchOptsChanges', 'opts', 'undo'],
  docs: ['repo/packages/docs/docs/options.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
