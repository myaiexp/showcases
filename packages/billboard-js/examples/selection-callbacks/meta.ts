// billboard-js example: Select Points with Callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select Points with Callbacks',
  summary:
    'data.selection.enabled lets a click select a point, and onselected and onunselected report it; the card selects points by API and the readout lists every call.',
  section: 'Interaction & Selection',
  tags: ['data.selection.enabled', 'data.onselected', 'data.onunselected', 'chart.select', 'chart.selected'],
  docs: [
    'repo/src/config/Options/data/selection.ts',
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/selection.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
