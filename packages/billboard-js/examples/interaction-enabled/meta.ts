// billboard-js example: Interaction Switch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interaction Switch',
  summary:
    'interaction.enabled false turns off every pointer interaction on the chart: tooltip, focus, selection and events. The toggle flips it on a live chart.',
  section: 'Interaction & Selection',
  tags: ['interaction.enabled', 'chart.config'],
  docs: [
    'repo/src/config/Options/interaction/interaction.ts',
    'repo/src/Chart/api/chart.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
