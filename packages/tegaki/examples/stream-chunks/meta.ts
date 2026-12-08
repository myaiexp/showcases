// tegaki example: Streamed Text Chunks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Streamed Text Chunks',
  summary:
    'Text arriving in chunks, as from a chat API, is fed to a running engine with engine.update({ text: accumulated }); the pen keeps writing whatever is new, and catchUp speeds it up when it falls behind. The stream is simulated on a timer.',
  section: 'Streaming',
  tags: ['engine.update', 'text', 'catchUp', 'speed', 'streaming'],
  docs: [
    'repo/packages/website/src/content/docs/guides/streaming.mdx',
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
