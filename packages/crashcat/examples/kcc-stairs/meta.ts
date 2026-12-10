// crashcat example: KCC: Walking Up Stairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Walking Up Stairs',
  summary:
    "Two characters run at a staircase of 0.3 m steps: the left one keeps the default walkStairsStepUp and climbs, the right one has it set to zero and is stopped by the first riser.",
  section: 'Character Controllers',
  tags: ['kcc.createDefaultUpdateSettings', 'UpdateSettings.walkStairsStepUp', 'UpdateSettings.walkStairsMinStepForward', 'kcc.update'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
