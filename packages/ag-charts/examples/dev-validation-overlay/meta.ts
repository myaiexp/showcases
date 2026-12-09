// ag-charts example: Validation Overlay
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Validation Overlay',
  summary:
    'An invalid option is reported inside the chart by validations.showOverlayOn. Console output is switched off with consoleOn so the overlay is the only report.',
  section: 'Getting Started',
  tags: ['validations', 'showOverlayOn'],
  docs: [
    `${D}/dev-validation/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
