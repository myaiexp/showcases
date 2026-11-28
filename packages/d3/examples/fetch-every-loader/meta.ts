// d3 example: Every d3-fetch loader, offline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Every d3-fetch loader, offline',
  summary:
    'Text, JSON, CSV (with and without autoType), TSV, a pipe-delimited dsv, XML, HTML, SVG, an image, a Blob and an ArrayBuffer, each loaded by its d3-fetch function from a blob: URL made in the page, with what the promise resolved to written beside it.',
  section: 'd3-fetch',
  tags: ['text', 'json', 'csv', 'tsv', 'dsv', 'xml', 'html', 'svg', 'image', 'blob', 'buffer', 'autoType'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-fetch.md', 'repo/docs/d3-dsv.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
