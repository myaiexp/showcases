// ag-charts example: Custom Theme on a Base Theme
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Theme on a Base Theme',
  summary:
    'A custom theme is an object. baseTheme names the stock theme to build on, and the properties you set replace its defaults. This one starts from ag-default-dark and changes the title size and accent colour.',
  section: 'Themes',
  tags: ['theme.baseTheme', 'theme.overrides', 'theme.params'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
