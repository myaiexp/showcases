// billboard-js example: Plugin: Text Overlap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin: Text Overlap',
  summary:
    'With the TextOverlap plugin, data labels that would land on top of each other are hidden, leaving the readable ones; extent and area tune how strict it is.',
  section: 'Plugins',
  tags: ['plugins', 'TextOverlap', 'data.labels', 'extent', 'area'],
  docs: [
    'repo/src/Plugin/textoverlap/index.ts',
    'repo/src/Plugin/textoverlap/Options.ts',
    'repo/Plugin-Interface.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
