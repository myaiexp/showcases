// tegaki example: Tune Stream Speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tune Stream Speed',
  summary:
    'Two sliders retune a streaming engine live with engine.update({ time: { speed, catchUp } }): speed is the base pace, catchUp how hard the pen hurries when text is buffered; the readout shows how far behind it falls.',
  section: 'Streaming',
  tags: ['speed', 'catchUp', 'time', 'engine.update', 'streaming'],
  docs: [
    'repo/packages/website/src/content/docs/guides/streaming.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
