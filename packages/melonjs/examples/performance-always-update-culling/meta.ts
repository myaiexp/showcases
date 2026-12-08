// melonjs example: Off-screen objects stop updating unless alwaysUpdate is set
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Off-screen objects stop updating unless alwaysUpdate is set',
  summary:
    'Two walkers stand outside the camera view, one with alwaysUpdate and one without. The counters show that only the flagged one keeps updating, until the camera moves over both.',
  section: 'Performance',
  tags: ['alwaysUpdate', 'inViewport', 'Renderable.update', 'app.viewport.moveTo', 'culling'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
