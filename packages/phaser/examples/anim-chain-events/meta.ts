// phaser example: Chained animations and events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chained animations and events',
  summary:
    'sprite.chain queues animations to start when the current one completes. The blob plays idle twice, then run and attack, and an event log shows animationstart and animationcomplete as they fire.',
  section: 'Animations',
  tags: ['sprite.chain', 'animationstart', 'animationcomplete', 'animationcomplete-key', 'repeat'],
  docs: ['repo/skills/animations/SKILL.md', 'repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
