// ag-charts example: Style Nonce
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Style Nonce',
  summary:
    'The styleNonce option puts a nonce on the style tags the chart adds, so a page can use a style-src nonce policy instead of unsafe-inline. The chart draws as usual, and the caption shows the nonce the option was given.',
  section: 'Getting Started',
  tags: ['styleNonce'],
  docs: [
    `${D}/security/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
