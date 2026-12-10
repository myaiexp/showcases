// phaser example: Arcade: Gravity and Bounce
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Gravity and Bounce',
  summary:
    'Physics images fall under world gravity, setBounce gives each a different rebound, and setCollideWorldBounds keeps them inside the canvas. Click to drop another ball.',
  section: 'Arcade Physics',
  tags: ['physics.add.image', 'setBounce', 'setCollideWorldBounds', 'gravity', 'setVelocity'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
