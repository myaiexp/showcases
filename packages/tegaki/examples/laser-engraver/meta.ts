// tegaki example: Laser Engraver
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Laser Engraver',
  summary:
    'A plotter font burned into steel: a paint plugin passes a style function of draw progress that colours each point by how long ago the beam passed it (frame.time − (start + duration·t)), so the line cools from white-hot to char, and an overlay throws sparks off every active head with the seeded random(key).',
  section: 'Highlights',
  tags: ['paint', 'style function', 'frame.time', 'overlay', 'random', 'bounds', 'strokeEasing', 'tegaki/fonts/hershey-script'],
  docs: ['repo/packages/website/src/content/docs/api/renderer.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
