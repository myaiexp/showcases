// charming example: Particle fountain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle fountain',
  summary:
    "A particle system built from Charming's process functions. Each frame cm.push appends new particles to the data, cm.each applies gravity and moves them with vectors, and cm.eachRight walks the data backwards so it can splice out the ones whose lifespan has run out; what is left is drawn as fading circles.",
  section: 'Highlights',
  tags: ['cm.push', 'cm.each', 'cm.eachRight', 'flow.process', 'cm.vec', 'vecFromAngle', 'fillOpacity'],
  docs: ['repo/docs/process.md', 'repo/docs/vector.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
