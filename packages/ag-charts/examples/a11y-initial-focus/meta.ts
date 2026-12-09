// ag-charts example: Initial Keyboard Focus
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Initial Keyboard Focus',
  summary:
    'keyboard.initialFocus chooses which data item receives focus when the keyboard first enters the chart. The default data-start lands on the first bar, and data-end on the last one.',
  section: 'Interactivity',
  tags: ['keyboard.initialFocus', 'data-start', 'data-end'],
  docs: [
    `${D}/accessibility/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
