// crashcat example: KCC: Sticking to the Floor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Sticking to the Floor',
  summary:
    "Two characters run down the same 25 degree ramp: the left one has the default stickToFloorStepDown and stays grounded, the right one has it zeroed and keeps leaving the ground, shown by the colour of its capsule and a count of airborne frames.",
  section: 'Character Controllers',
  tags: ['UpdateSettings.stickToFloorStepDown', 'kcc.stickToFloor', 'kcc.isSupported', 'kcc.update'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
