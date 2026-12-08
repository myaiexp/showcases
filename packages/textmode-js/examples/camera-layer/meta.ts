// textmode-js example: Per-layer cameras
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-layer cameras',
  summary:
    'The same box is drawn in two layers. The base layer uses the default camera and looks down on a dotted floor; an overlay layer owns a camera created with layer.createCamera() that orbits the box. Because the cameras are separate, only the overlay\'s view moves.',
  section: 'Cameras and Projection',
  tags: ['layer.createCamera', 'layer.setCamera', 'setPosition', 'lookAt', 'layers.add'],
  docs: ['repo/docs/cameras-and-projection.md', 'repo/docs/layers-and-compositing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
