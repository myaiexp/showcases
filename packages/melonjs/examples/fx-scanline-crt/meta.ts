// melonjs example: Scanlines and CRT Curvature
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scanlines and CRT Curvature',
  summary:
    'ScanlineEffect on the camera lays horizontal scanlines over the frame; curvature adds barrel distortion and vignetteStrength darkens the corners for a CRT monitor look.',
  section: 'Effects and shaders',
  tags: ['ScanlineEffect', 'setOpacity', 'setCurvature', 'setVignetteStrength', 'addPostEffect'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
