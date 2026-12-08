// textmode-js example: Camera objects
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera objects',
  summary:
    'A torus with a sphere in its hole is viewed through a camera object made with createCamera(). A second camera is a copy() moved with move() and aimed with lookAt(); setCamera() switches between them with a button, and cards switch on their own.',
  section: 'Cameras and Projection',
  tags: ['createCamera', 'setCamera', 'setPosition', 'lookAt', 'move', 'copy', 'TextmodeCamera'],
  docs: ['repo/docs/cameras-and-projection.md', 'repo/api/textmode.js/classes/TextmodeCamera.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
