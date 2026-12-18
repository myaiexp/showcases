// charming example: Noise flow field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise flow field',
  summary:
    "A field of arrows that turn as Perlin noise drifts through time. The arrow is a composite shape, a plain function that appends a group and three links, so it is appended and transformed like a built-in; cm.constant hands it the head angle unchanged, and one mapAttrs call maps the same noise value to each arrow's rotation and to its colour.",
  section: 'Highlights',
  tags: ['composite shape', 'cm.constant', 'cm.link', 'transformOrigin', 'cm.group', 'cm.noise', 'cm.mapAttrs', 'interpolate'],
  docs: ['repo/docs/shape.md', 'repo/docs/why-charming.md', 'repo/docs/noise.md', 'repo/docs/transform.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
