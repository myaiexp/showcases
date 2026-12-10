// phaser example: Matter: Sleeping Bodies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Sleeping Bodies',
  summary:
    'With enableSleeping, bodies that come to rest fall asleep and stop being simulated. sleepstart and sleepend events tint them grey while asleep and warm when woken, and a nudge wakes a whole pile.',
  section: 'Matter Physics',
  tags: ['enableSleeping', 'setSleepEvents', 'sleepstart', 'sleepend', 'setAwake'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
