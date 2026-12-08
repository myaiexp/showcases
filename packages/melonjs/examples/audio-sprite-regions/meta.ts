// melonjs example: Audio Sprites: One File, Many Effects
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Audio Sprites: One File, Many Effects',
  summary:
    'An audio asset can carry named regions in milliseconds and play them as sprites with audio.play(name, { sprite }); the same file holds a blip, a thump and a noise hit, and duration(name, id) reads the length of the region that instance plays.',
  section: 'Audio',
  tags: ['audio.play', 'sprite', 'PlayOptions', 'audio.duration', 'loader.preload', 'audio.init'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
