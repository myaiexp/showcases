// melonjs example: onActivateEvent and onDeactivateEvent: subscribe and unsubscribe in pairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'onActivateEvent and onDeactivateEvent: subscribe and unsubscribe in pairs',
  summary:
    'A Sprite subclass subscribes to GAME_UPDATE in onActivateEvent and releases it in onDeactivateEvent, so adding and removing it any number of times leaves exactly one live listener. A constructor subscription would leak.',
  section: 'Events',
  tags: ['onActivateEvent', 'onDeactivateEvent', 'event.on', 'event.off', 'Container.removeChild'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
