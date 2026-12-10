// phaser example: Input: Custom Hit Areas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Custom Hit Areas',
  summary:
    'setInteractive takes a Geom shape and its Contains function, so a circle, a triangle and an ellipse each react only inside their own outline. enableDebug draws the hit areas.',
  section: 'Input',
  tags: ['setInteractive', 'Phaser.Geom.Circle.Contains', 'Phaser.Geom.Triangle.Contains', 'Phaser.Geom.Ellipse.Contains', 'enableDebug'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
