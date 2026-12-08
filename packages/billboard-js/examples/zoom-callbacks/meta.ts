// billboard-js example: Zoom Callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zoom Callbacks',
  summary:
    'zoom.onzoomstart, onzoom and onzoomend report the zoom gesture and the x domain it ends on; each call is logged in the readout.',
  section: 'Zoom & Subchart',
  tags: ['zoom.onzoomstart', 'zoom.onzoom', 'zoom.onzoomend'],
  docs: [
    'repo/src/config/Options/interaction/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
