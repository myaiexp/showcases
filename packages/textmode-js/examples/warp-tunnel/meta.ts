// textmode-js example: Warp tunnel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Warp tunnel',
  summary:
    'Rings of 3D boxes line the z axis and a perspective camera flies down it, rolling its up vector as it goes. Glyphs and colours fade with depth, and new rings are placed ahead of the camera so the tunnel never ends.',
  section: 'Highlights',
  tags: ['camera', 'perspective', 'box', 'translate', 'rotateZ', 'deltaTime', 'radians'],
  docs: ['repo/docs/cameras-and-projection.md', 'repo/docs/3d-drawing.md', 'repo/docs/transforms.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
