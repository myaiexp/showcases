// melonjs example: Positional Audio: follow and listener
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Positional Audio: follow and listener',
  summary:
    'audio.play with follow tracks a renderable in world pixels and at pins a sound to a point; setListener puts the ear on a camera or a sprite, so a moving source pans left to right and falls off with distance.',
  section: 'Audio',
  tags: ['audio.play', 'follow', 'at', 'stopWithTarget', 'audio.setListener', 'audio.setSpatialDefaults', 'audio.unfollow', 'audio.panner'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
