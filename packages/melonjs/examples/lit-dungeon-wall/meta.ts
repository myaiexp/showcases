// melonjs example: Torchlit wall: Light2d, normal maps and specular glints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Torchlit wall: Light2d, normal maps and specular glints',
  summary:
    'A Stage with an ambient darkness, three coloured Light2d torches wandering over a brick wall painted in code. The wall sprite has a normal map built from raw pixels with a gloss mask in its alpha, so the bricks show relief and only the brass studs glint.',
  section: 'Highlights',
  tags: ['Light2d', 'softness', 'lightHeight', 'Stage.ambientLight', 'ambientLightingColor', 'normalMap', 'shininess', 'createImageBitmap', 'state.change'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-lighting/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
