// g2 example: Fetch connector reading a CSV
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fetch connector reading a CSV",
  summary:
    'Letter frequencies loaded by the fetch connector with format: "csv". The URL is a blob made from a vendored file, so nothing leaves the page.',
  section: "Data",
  tags: ['data', 'fetch', 'format', 'autoType', 'delimiter'],
  docs: [
    'repo/site/docs/manual/core/data/fetch.en.md',
    'repo/site/docs/manual/core/data/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
