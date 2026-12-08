// melonjs example: The Level Director: next, previous, reload
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The Level Director: next, previous, reload',
  summary:
    'Every tmx asset registers with the level director in preload order: level.load picks one, level.next and level.previous walk the list, level.reload restarts it, and getCurrentLevelId and levelCount read the state. The async option makes each call awaitable.',
  section: 'Tilemaps',
  tags: ['level.load', 'level.next', 'level.previous', 'level.reload', 'getCurrentLevelId', 'levelCount', 'onLoaded'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
