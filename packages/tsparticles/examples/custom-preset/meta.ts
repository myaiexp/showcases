// tsparticles example: A preset of your own, then overridden
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A preset of your own, then overridden',
  summary:
    'addPreset stores a named options object; loading with preset set to that name applies it, and the options passed alongside override it, here more and faster embers drifting to the right.',
  section: 'Customization',
  tags: ['pluginManager.addPreset', 'preset'],
  docs: ['repo/markdown/Plugins.md', 'repo/markdown/Options.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
