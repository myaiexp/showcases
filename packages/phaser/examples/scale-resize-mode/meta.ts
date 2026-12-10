// phaser example: RESIZE mode and the resize event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RESIZE mode and the resize event',
  summary:
    'In RESIZE mode the canvas fills its parent and the game size follows, with no scaling. The parent box changes width on a timer, and the scene re-lays out its corner markers and centred circle on every resize event.',
  section: 'Scale',
  tags: ['Scale.RESIZE', 'scale.on resize', 'gameSize', 'cameras.resize', 'resizeInterval'],
  docs: ['repo/skills/scale-and-responsive/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
