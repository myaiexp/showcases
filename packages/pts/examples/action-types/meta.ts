// pts example: Action Types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Action Types',
  summary:
    'The action callback receives every kind of pointer event. The last few are printed on the canvas with their position and drawn as coloured dots: move, down, drag, up, drop, click.',
  section: 'Space',
  tags: ['IPlayer.action', 'space.bindMouse', 'space.bindTouch'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
