// phaser example: ScaleManager readout and fullscreen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ScaleManager readout and fullscreen',
  summary:
    'A FIT game reads its own ScaleManager live: game size, display size, parent size, display scale and orientation, while the box around it changes width. In the full view a button toggles fullscreen.',
  section: 'Scale',
  tags: ['game.scale', 'gameSize', 'displaySize', 'parentSize', 'displayScale', 'orientation', 'toggleFullscreen', 'isFullscreen'],
  docs: ['repo/skills/scale-and-responsive/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
