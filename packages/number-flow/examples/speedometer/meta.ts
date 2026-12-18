// number-flow example: Speedometer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Speedometer',
  summary:
    'An SVG speedometer whose needle and readout move together: the flow uses style unit with kilometer-per-hour, its transformTiming matches the needle’s 900 ms ease, and switching to mph assigns a new format so the unit text fades across.',
  section: 'Highlights',
  tags: ['format', 'unit', 'transformTiming', '::part(unit)', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
