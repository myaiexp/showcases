// tsparticles example: A shape drawer class with per-particle data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A shape drawer class with per-particle data',
  summary:
    'A drawer written as a class: particleInit gives every particle its own number of points, getSidesCount reports them, draw traces the burst and particleDestroy forgets the particle.',
  section: 'Customization',
  tags: ['IShapeDrawer', 'particleInit', 'getSidesCount', 'particleDestroy', 'pluginManager.addShape'],
  docs: ['repo/markdown/Plugins.md', 'repo/markdown/Options/Plugins/Shapes.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
