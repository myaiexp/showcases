// billboard-js example: Plugin: Stanford Diagram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin: Stanford Diagram',
  summary:
    'The Stanford plugin colours scatter points by an epoch value and adds a colour scale beside the plot, with lines and polygon regions that label areas of the diagram.',
  section: 'Plugins',
  tags: ['plugins', 'Stanford', 'epochs', 'scale', 'lines', 'regions'],
  docs: [
    'repo/src/Plugin/stanford/index.ts',
    'repo/src/Plugin/stanford/Options.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
