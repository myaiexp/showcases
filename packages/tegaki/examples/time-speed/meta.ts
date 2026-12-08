// tegaki example: Uncontrolled Speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Uncontrolled Speed',
  summary:
    'In uncontrolled mode the engine runs its own clock, and time.speed scales it; a slider sends engine.update({ time: { mode, speed } }) and the readout shows how many real seconds one pass of the timeline now takes.',
  section: 'Time control',
  tags: ['time', 'uncontrolled', 'speed', 'engine.update'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
