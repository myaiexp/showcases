// ag-charts example: Validation Issue Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Validation Issue Events',
  summary:
    'The validations.issueRaised callback receives every distinct issue with its severity, so an app can send them to its own log. consoleOn picks which severities also reach the browser console.',
  section: 'Getting Started',
  tags: ['validations', 'issueRaised', 'consoleOn'],
  docs: [
    `${D}/dev-validation/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
