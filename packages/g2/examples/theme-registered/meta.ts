// g2 example: A custom theme registered by name
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom theme registered by name',
  summary:
    'A complete theme built by spreading ClassicDark() and replacing its colours and view fills, registered as theme.showcaseSunset and used by name in the Chart constructor.',
  section: 'Theme',
  tags: ['register', 'theme', 'ClassicDark', 'viewFill', 'plotFill'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/theme/overview.en.md',
    'repo/site/docs/manual/core/theme/classicDark.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
