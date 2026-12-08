// melonjs example: A first Stage: onResetEvent builds the scene
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A first Stage: onResetEvent builds the scene',
  summary:
    'A Stage subclass registered with state.set and entered with state.change. The scene is built in onResetEvent, which receives the Application.',
  section: 'Getting started',
  tags: ['Stage', 'state.set', 'state.change', 'state.PLAY', 'onResetEvent'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-getting-started/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
