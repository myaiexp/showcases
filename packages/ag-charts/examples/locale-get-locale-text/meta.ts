// ag-charts example: getLocaleText Callback
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'getLocaleText Callback',
  summary:
    'locale.getLocaleText receives each translation key and returns text from an application dictionary, or undefined to keep the built-in English. A language select (a timer in the card) swaps the dictionary and the overlay text follows.',
  section: 'Interactivity',
  tags: ['locale.getLocaleText', 'key', 'defaultValue', 'variables'],
  docs: [
    `${D}/localisation/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
