// niivue example: Event Log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Log',
  summary:
    'Niivue is an EventTarget: addEventListener takes any of its named events (locationChange, intensityChange, sliceTypeChange, azimuthElevationChange and more) and the detail holds the payload. Click and scroll around and watch the log.',
  section: 'Events',
  tags: ['addEventListener', 'locationChange', 'intensityChange', 'sliceTypeChange', 'azimuthElevationChange', 'signal'],
  docs: [
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/events.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
