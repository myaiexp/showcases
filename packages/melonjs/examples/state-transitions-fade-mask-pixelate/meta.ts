// melonjs example: State transitions: fade, mask and pixelate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'State transitions: fade, mask and pixelate',
  summary:
    'state.transition sets a global, sticky effect for every later state.change. The mask form needs a shape, here a unit Ellipse closing on the screen centre; pixelate is a shader effect.',
  section: 'Scenes and state',
  tags: ['state.transition', 'state.change', 'MaskEffect', 'Ellipse', 'Stage'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
