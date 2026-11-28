// d3 example: Typing a CSV, typed by autoType
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typing a CSV, typed by autoType',
  summary:
    'The docs’ autoType sample with extra columns, parsed by csvParse with autoType on every keystroke and joined into a table: each cell is coloured by the type autoType inferred (number, string, boolean, Date, null, NaN), showing which strings stay strings ("$1.00", "32px").',
  section: 'd3-dsv',
  tags: ['csvParse', 'autoType', 'selection.join', 'selection.data'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-dsv.md', 'repo/docs/d3-selection/joining.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
