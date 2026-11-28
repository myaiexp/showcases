// d3 example: Rows out as CSV, TSV and pipes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rows out as CSV, TSV and pipes',
  summary:
    'Six rows written three ways: csvFormat, tsvFormat and a dsvFormat("|") writer. A value is quoted only where it holds that format’s delimiter, a quote or a newline, so the commas row is quoted in CSV but not in TSV; dates come out as ISO strings and null as empty.',
  section: 'd3-dsv',
  tags: ['csvFormat', 'tsvFormat', 'dsvFormat', 'dsv.format'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-dsv.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
