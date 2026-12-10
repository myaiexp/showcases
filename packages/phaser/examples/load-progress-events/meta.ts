// phaser example: Loader progress and file events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loader progress and file events',
  summary:
    'A scene queues 18 images and listens to the loader\'s progress, filecomplete and complete events. A bar eases to the reported progress, each finished file drops a tile into a grid, and the batch is unloaded and loaded again in a loop.',
  section: 'Loading Assets',
  tags: ['load.image', 'load.on progress', 'filecomplete', 'complete', 'textures.remove', 'data URL'],
  docs: ['repo/skills/loading-assets/SKILL.md', 'repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
