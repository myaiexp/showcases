// melonjs example: Loading an image through loader.preload
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loading an image through loader.preload',
  summary:
    'A sprite sheet is turned into a data: URL, declared as an image asset and preloaded. The scene then builds its Sprite from the asset\'s name once a Stage replaces the loading state.',
  section: 'Getting started',
  tags: ['loader.preload', 'Sprite', 'Stage', 'state.change', 'state.LOADING'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-getting-started/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
