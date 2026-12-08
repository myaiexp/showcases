// wavesurfer example: Redraw Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Redraw Events',
  summary: 'redraw fires when a render starts and redrawcomplete when all channel chunks have drawn. Zoom and option changes both trigger them.',
  section: 'Events',
  tags: ['redraw', 'redrawcomplete', 'resize', 'zoom'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/renderer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
