// ag-charts example: Series Label Styling
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Label Styling',
  summary:
    'Series labels are switched on with label.enabled and styled with text options, a fill and a border. insideStyle and outsideStyle restyle a label by whether it falls inside or outside its bar.',
  section: 'Data Elements',
  tags: ['label.enabled', 'label.color', 'label.fill', 'label.border', 'insideStyle', 'outsideStyle'],
  docs: [
    `${D}/series-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
