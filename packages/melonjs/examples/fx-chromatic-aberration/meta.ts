// melonjs example: Chromatic Aberration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chromatic Aberration',
  summary:
    'ChromaticAberrationEffect splits the colour channels apart by an offset in texels, on one sprite and then on the whole camera.',
  section: 'Effects and shaders',
  tags: ['ChromaticAberrationEffect', 'setOffset', 'app.viewport', 'addPostEffect'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
