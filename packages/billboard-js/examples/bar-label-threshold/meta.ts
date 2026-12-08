// billboard-js example: Bar: label.threshold
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bar: label.threshold',
  summary:
    'With data labels on, bar.label.threshold hides the labels of bars whose value is small against the y domain, so short bars stay uncluttered.',
  section: 'Bar',
  tags: ['bar.label.threshold', 'data.labels'],
  docs: [
    'repo/src/config/Options/shape/bar.ts',
    'repo/src/config/Options/data/data.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
