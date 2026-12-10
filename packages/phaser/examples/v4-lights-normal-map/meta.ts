// phaser example: Point Light and Normal Map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Point Light and Normal Map',
  summary:
    'A stone slab of domes carries a normal map made in code, loaded as the second URL of load.image. setLighting(true) and a point light that orbits the slab make each dome shade as the light passes.',
  section: 'v4 Rendering',
  tags: ['lights.enable', 'addLight', 'setLighting', 'setAmbientColor', 'load.image normal map'],
  docs: ['repo/skills/v4-new-features/SKILL.md', 'repo/skills/loading-assets/SKILL.md', 'repo/skills/game-object-components/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
