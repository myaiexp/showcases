// niivue example: Frames of a 4D Series
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Frames of a 4D Series',
  summary:
    'A 4D image (a run of volumes over time) shows one frame at a time. setFrame4D(id, n) chooses the frame, and the frameChange event reports each change; here a block-design run lights up the visual cortex while the stimulus is on.',
  section: 'Time Series',
  tags: ['setFrame4D', 'getFrame4D', 'frameChange', 'nFrame4D'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
