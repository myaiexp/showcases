// phaser example: Stagger play and random start frame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stagger play and random start frame',
  summary:
    'Two ways to keep a crowd from moving in lockstep: staggerPlay starts a row of sprites at 120 ms intervals, and randomFrame starts each sprite of another row on a random frame.',
  section: 'Animations',
  tags: ['anims.staggerPlay', 'randomFrame', 'showOnStart', 'hideOnComplete', 'anims.create'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
