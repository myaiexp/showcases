// tsparticles example: A plugin that draws over the whole canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A plugin that draws over the whole canvas',
  summary:
    'A container plugin of your own: needsPlugin switches it on from a custom option, getPlugin makes an instance per container, and its draw hook paints the centre of mass of all the particles with a spoke to each one.',
  section: 'Customization',
  tags: ['pluginManager.addPlugin', 'IPlugin', 'IContainerPlugin.draw', 'needsPlugin', 'getPlugin'],
  docs: ['repo/markdown/Plugins.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
