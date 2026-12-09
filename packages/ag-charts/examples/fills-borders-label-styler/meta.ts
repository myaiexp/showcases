// ag-charts example: Gradient Fill on Selected Labels
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Gradient Fill on Selected Labels',
  summary:
    'A label itemStyler can return a fill of its own. Labels for names starting with D or E get an orange gradient box while the rest keep the shared light fill.',
  section: 'Layout & Styling',
  tags: ['label.itemStyler', 'gradient', 'fill', 'cornerRadius'],
  docs: [
    `${D}/fills-borders/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
