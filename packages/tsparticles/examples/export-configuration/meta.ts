// tsparticles example: Export the configuration as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export the configuration as JSON',
  summary:
    "The JSON export plugin serialises the container's actual options. The panel prints it, trimmed to the first lines.",
  section: 'Getting Started',
  tags: ['Container.export', 'export json', 'actualOptions'],
  docs: ['repo/markdown/Container.md', 'repo/markdown/Options/Plugins/Exports.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
