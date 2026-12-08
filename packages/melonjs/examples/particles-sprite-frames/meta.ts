// melonjs example: Sprite-Sheet Particles and Random Frames
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite-Sheet Particles and Random Frames',
  summary:
    'framewidth and frameheight cut the emitter image into a grid; frames picks the sequence a particle plays over its life, and randomFrame gives each particle one frame for good, so debris varies in shape from one sheet in one batch.',
  section: 'Particles and trails',
  tags: ['ParticleEmitter', 'framewidth', 'frameheight', 'frames', 'randomFrame', 'image'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-particles-and-trails/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
