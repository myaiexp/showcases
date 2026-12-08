// melonjs example: Ordered Dither with a Palette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ordered Dither with a Palette',
  summary:
    'DitherEffect on the camera redraws the scene in a few levels per channel, or in a palette of your own, with an ordered dither between the nearest colours; size sets the drawn pixel width.',
  section: 'Effects and shaders',
  tags: ['DitherEffect', 'levels', 'palette', 'size', 'strength', 'setPalette', 'setLevels'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
