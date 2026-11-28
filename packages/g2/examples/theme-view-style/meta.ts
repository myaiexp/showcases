// g2 example: Paint the view and plot areas from the theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paint the view and plot areas from the theme',
  summary:
    'An Apple share price line on a navy view with a lighter plot area. theme.view sets viewFill and plotFill; viewStyle adds a stroke round the plot.',
  section: 'Theme',
  tags: ['theme.view', 'viewFill', 'plotFill', 'viewStyle', 'gridStroke'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/theme/overview.en.md',
    'repo/site/docs/manual/core/theme/classicDark.en.md',
    'repo/site/docs/manual/core/view.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
