// ag-charts example: Time Value Formats
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Time Value Formats',
  summary:
    'One line series takes dates as a Date object, a Unix epoch in milliseconds, an ISO date string and an ISO date-time string in the same field. The time axis reads all four.',
  section: 'Data',
  tags: ['time axis', 'Date', 'epoch', 'ISO 8601'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
    `${D}/axes-time/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
