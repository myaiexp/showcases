// melonjs example: scaleMethod: fit, fill, flex and stretch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'scaleMethod: fit, fill, flex and stretch',
  summary:
    'scaleMethod decides how the canvas uses its container: fit keeps the design resolution and letterboxes, fill-min and fill-max resize the renderer so the game sees more or less world, flex resizes one or both axes, stretch scales each axis alone and ovals the circles. A select switches it live.',
  section: 'Display and scaling',
  tags: ['scale', 'scaleMethod', 'fit', 'fill-min', 'fill-max', 'flex', 'stretch', 'app.resize', 'app.settings', 'scaleTarget'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-display-and-scaling/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
