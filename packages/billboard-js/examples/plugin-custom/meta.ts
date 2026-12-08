// billboard-js example: Writing a Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Writing a Plugin',
  summary:
    'A plugin is a class with $init, $redraw and $willDestroy hooks; this one adds a badge with the chart\'s maximum, updates it on every redraw, and removes it on destroy.',
  section: 'Plugins',
  tags: ['plugins', '$beforeInit', '$init', '$redraw', '$willDestroy', 'chart.plugins'],
  docs: [
    'repo/Plugin-Interface.md',
    'repo/src/Plugin/Plugin.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
