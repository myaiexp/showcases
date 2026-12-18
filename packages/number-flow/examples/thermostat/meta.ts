// number-flow example: Thermostat
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Thermostat',
  summary:
    'A thermostat dial with a half-degree setpoint (unit style, one fraction digit) and an outdoor reading with signDisplay exceptZero, so the sign fades in and out as it crosses freezing; switching °C and °F assigns new format objects and every digit rolls.',
  section: 'Highlights',
  tags: ['format', 'unit', 'signDisplay', 'minimumFractionDigits', 'numberPrefix', '::part(unit)'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
