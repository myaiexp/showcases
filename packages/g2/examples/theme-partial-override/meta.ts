// g2 example: Override part of a theme: palette and margins
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Override part of a theme: palette and margins',
  summary:
    'A streamgraph whose palette comes from a partial theme override: theme with type classicDark plus a replacement category10, so everything else in the theme stays.',
  section: 'Theme',
  tags: ['theme', 'category10', 'partial override'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/theme/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
