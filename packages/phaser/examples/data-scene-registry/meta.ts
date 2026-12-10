// phaser example: Scene data and the registry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene data and the registry',
  summary:
    'this.data belongs to one scene, while this.registry is shared by every scene in the game. The game scene writes both, and a separate panel scene reads the registry through registry.events and shows what it cannot see in the scene data.',
  section: 'Data and Events',
  tags: ['this.data', 'registry.set', 'registry.events', 'data.values', 'changedata-score'],
  docs: ['repo/skills/data-manager/SKILL.md', 'repo/skills/scenes/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
