// melonjs example: A GLB Written in Code, With a Clip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A GLB Written in Code, With a Clip',
  summary:
    'A binary glTF built from vertex data in code is preloaded as a glb asset from a data URI and wrapped in a GLTFModel; the file carries a looping rotation clip that setCurrentAnimation plays, and scale gives pixels per glTF unit.',
  section: '3D',
  tags: ['glb', 'GLTFModel', 'loader.getGLTF', 'setCurrentAnimation', 'getAnimationNames', 'animationspeed', 'level.load', 'rightHanded'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d-assets/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
