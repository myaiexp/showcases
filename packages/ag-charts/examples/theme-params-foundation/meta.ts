// ag-charts example: Foundation Theme Parameters
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Foundation Theme Parameters',
  summary:
    'The params object sets styles across the whole chart in one place. Three foundation colours and the font determine almost everything else, including tooltip colours, which can still be set directly with tooltipBackgroundColor and tooltipTextColor.',
  section: 'Themes',
  tags: ['theme.params', 'foregroundColor', 'backgroundColor', 'accentColor', 'fontFamily', 'fontSize'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
