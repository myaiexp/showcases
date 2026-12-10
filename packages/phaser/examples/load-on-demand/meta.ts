// phaser example: Load on demand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load on demand',
  summary:
    'Loading after create(): queue a file, call load.start(), and use the filecomplete-image-<key> event to add it as soon as it lands. A new tile is requested every second, and a placeholder shows until each one arrives.',
  section: 'Loading Assets',
  tags: ['load.image after create', 'load.start', 'filecomplete-image-key', 'textures.exists'],
  docs: ['repo/skills/loading-assets/SKILL.md', 'repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
