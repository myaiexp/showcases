// textmode-js example: Direct camera calls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Direct camera calls',
  summary:
    'Three boxes stand on a dotted floor while camera() circles them, with the eye moving on a ring and always looking at the origin. A switch stops the automatic orbit so sliders can set the angle and eye height.',
  section: 'Cameras and Projection',
  tags: ['camera', 'lookAt', 'perspective', 'push/pop'],
  docs: ['repo/docs/cameras-and-projection.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
