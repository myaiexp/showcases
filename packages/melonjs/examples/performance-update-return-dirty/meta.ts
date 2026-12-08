// melonjs example: update returns true only when something changed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'update returns true only when something changed',
  summary:
    'Frames where no update reports a change are not drawn. A sprite that sits still costs no draw passes, and the toggle makes it return true every frame, which the draw counter shows as a redraw sixty times a second.',
  section: 'Performance',
  tags: ['Renderable.update', 'return true', 'event.GAME_BEFORE_DRAW', 'isDirty', 'timer'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
