// crashcat example: KCC: Crouching with setShape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Crouching with setShape',
  summary:
    "A character crouches to run under a low beam and tries to stand up again on the far side: kcc.setShape swaps the capsule and refuses the taller one while it would penetrate the beam. In the full view shift or C crouches.",
  section: 'Character Controllers',
  tags: ['kcc.setShape', 'KCC.shapeOffset', 'capsule.create'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
