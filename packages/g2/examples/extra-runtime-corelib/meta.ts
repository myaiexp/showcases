// g2 example: A slimmer chart class from Runtime and corelib
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A slimmer chart class from Runtime and corelib',
  summary:
    'A chart class assembled with extend(Runtime, corelib()) instead of the full Chart. It draws the same cell heatmap with only the core library.',
  section: 'Extra Topics',
  tags: ['Runtime', 'extend', 'corelib', 'bundle'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/bundle.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
