// melonjs example: A custom CameraEffect: cinematic letterbox bars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom CameraEffect: cinematic letterbox bars',
  summary:
    'Subclassing CameraEffect gives update(dt) and draw(renderer, width, height) hooks over the camera\'s view. This effect slides black bars in, holds, and sets isComplete so the camera destroys it.',
  section: 'Camera and drawing',
  tags: ['CameraEffect', 'camera.addCameraEffect', 'isComplete', 'update', 'draw'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
