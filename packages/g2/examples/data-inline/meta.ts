// g2 example: Inline data connector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inline data connector",
  summary:
    'Bars drawn from rows written straight into the spec. data: { type: "inline", value } is the long form of the default connector, and a bare array is its shorthand.',
  section: "Data",
  tags: ['data', 'inline', 'value'],
  docs: [
    'repo/site/docs/manual/core/data/inline.en.md',
    'repo/site/docs/manual/core/data/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
