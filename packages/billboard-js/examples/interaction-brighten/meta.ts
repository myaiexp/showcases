// billboard-js example: Brighten Selected Slice
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brighten Selected Slice',
  summary:
    'interaction.brighten lightens the selected slice of a donut; setting it to false leaves the selected colour as it was. The card selects slices through the API.',
  section: 'Interaction & Selection',
  tags: ['interaction.brighten', 'data.selection.enabled', 'chart.select'],
  docs: [
    'repo/src/config/Options/interaction/interaction.ts',
    'repo/src/Chart/api/selection.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
