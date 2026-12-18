// melonjs example: Galton board: bouncing balls build a bell curve
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Galton board: bouncing balls build a bell curve',
  summary:
    'A triangle of static Ellipse pegs on the built-in SAT world. Dynamic balls with a low gravityScale and some restitution bounce left or right at every row and pass through each other (collisionMask); a custom Renderable draws where they land, which fills in as a binomial histogram.',
  section: 'Highlights',
  tags: ['Ellipse', 'bodyDef', 'restitution', 'gravityScale', 'maxVelocity', 'collisionMask', 'timer.setInterval', 'Renderable.draw'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
