// tegaki example: A Reply Written Live
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Reply Written Live',
  summary:
    'A chat reply handwritten as it streams: tokens arrive at an uneven pace and each one is added with engine.update({ text }); uncontrolled time writes whatever is new, catchUp speeds the pen when the stream runs ahead, and the readout compares what has arrived with what is written.',
  section: 'Highlights',
  tags: ['engine.update', 'catchUp', 'speed', 'uncontrolled', 'currentTime', 'duration', 'isComplete', 'onComplete'],
  docs: [
    'repo/packages/website/src/content/docs/guides/streaming.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
