// tsparticles example: Easing curves compared
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Easing curves compared',
  summary:
    'The easing plugins register named curves. This plots eight of them from the engine and sends a dot along each, so the names used by easing options can be compared.',
  section: 'Animation',
  tags: ['easings', 'pluginManager.getEasing', 'ease-out-bounce', 'ease-out-elastic', 'ease-out-back'],
  docs: [
    'repo/markdown/Options/Plugins/Easings.md',
    'repo/plugins/easings/bounce/README.md',
    'repo/plugins/easings/elastic/README.md',
    'repo/plugins/easings/smoothstep/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
