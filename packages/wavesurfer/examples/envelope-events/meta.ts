// wavesurfer example: Envelope Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Envelope Events',
  summary:
    'Logs the Envelope plugin\'s two events: points-change when the curve is edited and volume-change as the level moves along it.',
  section: 'Envelope',
  tags: ['EnvelopePlugin', 'points-change', 'volume-change', 'getPoints'],
  docs: ['repo/README.md', 'repo/src/plugins/envelope.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
