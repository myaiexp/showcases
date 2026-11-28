// g2 example: The five built-in themes on one chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The five built-in themes on one chart',
  summary:
    'One stacked bar chart drawn in each built-in theme in turn: classicDark, dark, light, classic and academy. Only theme.type changes between them.',
  section: 'Theme',
  tags: ['theme', 'light', 'dark', 'classic', 'classicDark', 'academy'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/theme/overview.en.md',
    'repo/site/docs/manual/core/theme/classic.en.md',
    'repo/site/docs/manual/core/theme/classicDark.en.md',
    'repo/site/docs/manual/core/theme/academy.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
