// melonjs example: Loader events: LOADER_PROGRESS and LOADER_COMPLETE
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loader events: LOADER_PROGRESS and LOADER_COMPLETE',
  summary:
    'A preload of several data: URL images reports LOADER_PROGRESS as each one lands and LOADER_COMPLETE at the end. The progress bar is drawn by a Stage that replaces the loading state, and subscribe with once for a completion handler.',
  section: 'Events',
  tags: ['event.LOADER_PROGRESS', 'event.LOADER_COMPLETE', 'event.once', 'loader.preload', 'Stage'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-getting-started/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
