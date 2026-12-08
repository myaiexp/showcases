// melonjs example: Tween paths: array targets with Linear, Bezier and CatmullRom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tween paths: array targets with Linear, Bezier and CatmullRom',
  summary:
    'A tween whose target is an array runs through each value in turn. The select swaps the interpolation function: Linear keeps the corners, CatmullRom rounds them through the points, and Bezier treats the points as control points.',
  section: 'Scenes and state',
  tags: ['Tween.to', 'Tween.Interpolation', 'interpolation', 'Tween.Easing.Linear'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
