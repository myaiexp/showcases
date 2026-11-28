// d3 example: What a date parser accepts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'What a date parser accepts',
  summary:
    'Date strings through parsers built with utcParse, plus isoParse. A parser returns null only when the string does not match its pattern ("June 15" for %b); fields that match but are out of range roll over instead (29 Feb 2023 becomes 1 March, month 31 runs into a later year), and %Y reads "24" as the year 24.',
  section: 'd3-time-format',
  tags: ['utcParse', 'isoParse', 'locale.parse', 'utcFormat', 'transition.delay'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/docs/d3-time-format.md', 'repo/docs/d3-transition/timing.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
