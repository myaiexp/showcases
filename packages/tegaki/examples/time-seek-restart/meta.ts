// tegaki example: Seek and Restart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seek and Restart',
  summary:
    'engine.seek() jumps an uncontrolled engine to a time in seconds or to a percentage string such as \'50%\', and engine.restart() starts it over; buttons call both and a readout shows currentTime.',
  section: 'Time control',
  tags: ['engine.seek', 'engine.restart', 'engine.play', 'engine.pause', 'currentTime'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
