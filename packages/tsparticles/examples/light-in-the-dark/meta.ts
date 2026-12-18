// tsparticles example: A torch that casts particle shadows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A torch that casts particle shadows',
  summary:
    'The light interaction turns the pointer into a lamp: a warm gradient lights the dark canvas around it and every spinning polygon throws a long black shadow away from the light.',
  section: 'Highlights',
  tags: ['onHover', 'light', 'modes.light.area', 'modes.light.shadow', 'shape.type', 'rotate'],
  docs: [
    'repo/interactions/light/README.md',
    'repo/markdown/Options/Interactivity/Events.md',
    'repo/markdown/Options/Particles/Shape.md',
    'repo/markdown/Options/Particles/Rotate.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
