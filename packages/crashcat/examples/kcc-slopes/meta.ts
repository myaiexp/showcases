// crashcat example: KCC: Slopes and maxSlopeAngle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Slopes and maxSlopeAngle',
  summary:
    "Three characters walk at ramps of 30, 45 and 60 degrees with a 50 degree maxSlopeAngle: the first two climb, the third is stopped and reports ON_STEEP_GROUND. A slider changes the limit.",
  section: 'Character Controllers',
  tags: ['kcc.create', 'KCCSettings.maxSlopeAngle', 'GroundState.ON_STEEP_GROUND', 'kcc.isSlopeTooSteep', 'KCC.ground'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
