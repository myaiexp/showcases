// tsparticles example: A custom updater that makes particles breathe
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom updater that makes particles breathe',
  summary:
    'addParticleUpdater registers code that runs on every particle each frame: init gives each one a random phase, and update swells and shrinks its size along a sine wave.',
  section: 'Customization',
  tags: ['pluginManager.addParticleUpdater', 'IParticleUpdater.init', 'IParticleUpdater.update', 'IDelta'],
  docs: ['repo/markdown/Plugins.md', 'repo/markdown/Options/Plugins/Updaters.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
