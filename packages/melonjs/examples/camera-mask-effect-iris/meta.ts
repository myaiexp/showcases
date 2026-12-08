// melonjs example: MaskEffect: an iris that closes on the hero and opens again
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'MaskEffect: an iris that closes on the hero and opens again',
  summary:
    'A MaskEffect on the camera covers the screen with a colour through a growing unit Ellipse that closes on a chosen renderable. The hide leg is kept alive with isPersistent, and a reveal leg opens it again.',
  section: 'Camera and drawing',
  tags: ['MaskEffect', 'camera.addCameraEffect', 'removeCameraEffect', 'isPersistent', 'Ellipse'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
