// phaser example: Camera Split Screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera Split Screen',
  summary:
    'Two cameras with half-width viewports each follow their own player through one world, so a split-screen view needs no extra scene. The divider is drawn between them.',
  section: 'Cameras',
  tags: ['cameras.add', 'setViewport', 'startFollow', 'setBounds'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
