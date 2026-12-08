// melonjs example: Ground Shadow Blobs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ground Shadow Blobs',
  summary:
    'A mesh with castGroundShadow gets a soft blob on the floor plane named by shadowGroundY; the blob fades as the caster rises. shadowScale, shadowOpacity, shadowOffset and shadowStretch shape it for a low sun.',
  section: '3D',
  tags: ['castGroundShadow', 'shadowGroundY', 'shadowOpacity', 'shadowScale', 'shadowOffset', 'shadowStretch', 'shadowDirectionX'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
