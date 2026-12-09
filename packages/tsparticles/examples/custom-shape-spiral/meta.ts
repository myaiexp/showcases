// tsparticles example: A custom spiral shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom spiral shape',
  summary:
    'A shape of your own: a drawer registered on a fresh engine traces an Archimedean spiral from the particle radius and the spacing in its shape options, and the engine strokes and spins it.',
  section: 'Customization',
  tags: [
    'pluginManager.register',
    'pluginManager.addShape',
    'IShapeDrawer.draw',
    'shape.options',
    'particle.shapeData',
  ],
  docs: [
    'repo/markdown/Plugins.md',
    'repo/markdown/Options/Plugins/Shapes.md',
    'repo/markdown/Options/Particles/Shape.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
