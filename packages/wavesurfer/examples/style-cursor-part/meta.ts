// wavesurfer example: Style the Cursor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style the Cursor',
  summary: 'The waveform lives in a shadow root, but exposes parts. ::part(cursor) styles the playhead from the example\'s own CSS.',
  section: 'CSS styling',
  tags: ['::part(cursor)', 'part'],
  docs: ['repo/src/renderer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
