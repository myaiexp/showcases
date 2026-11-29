// hyperframes example: Audio fades and levels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Audio fades and levels',
  summary:
    'Two synthesised audio tracks under a pair of level meters: a pad with data-fade-in 1.2, data-fade-out 1.5 and data-volume 0.8, and an arpeggio that joins at 1.5 s at half volume. The sounds are generated as WAV data in the page, and the player starts muted, so unmute it to listen.',
  section: 'Media',
  tags: ['audio', 'data-volume', 'data-fade-in', 'data-fade-out', 'data-start', 'data-duration'],
  docs: [
    'repo/docs/reference/html-schema.mdx',
    'repo/docs/reference/audio-effects.mdx',
    'repo/docs/guides/media.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
