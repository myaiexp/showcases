// hyperframes example: Ducking with a volume lane
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ducking with a volume lane',
  summary:
    'A volume lane in data-automation drops a music pad from 1 to 0.25 while a synthesised voice-over speaks from 2 s to 4 s, then lets it back up. Lane times count from the clip\'s own start, a lane holds its first and last values outside its points, and two level bars draw the same numbers. The player starts muted: unmute to listen.',
  section: 'Media',
  tags: ['data-automation', 'volume lane', 'points', 'audio', 'ducking'],
  docs: [
    'repo/docs/reference/audio-effects.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
