// phaser example: A custom EventEmitter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom EventEmitter',
  summary:
    'A standalone Phaser.Events.EventEmitter drives three lamps: one listens with on, one with once, and one is later removed with off. The readout shows listenerCount and eventNames, and removeAllListeners ends the run.',
  section: 'Data and Events',
  tags: ['Events.EventEmitter', 'on', 'once', 'off', 'emit', 'listenerCount', 'eventNames', 'removeAllListeners'],
  docs: ['repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
