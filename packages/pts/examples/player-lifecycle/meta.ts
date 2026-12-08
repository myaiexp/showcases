// pts example: Player Lifecycle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Player Lifecycle',
  summary:
    'One player object with start, animate, action and resize callbacks. Clicks add ripples through action(), and the readout counts how often each callback has run.',
  section: 'Space',
  tags: ['IPlayer', 'space.add', 'start', 'animate', 'action', 'resize'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
