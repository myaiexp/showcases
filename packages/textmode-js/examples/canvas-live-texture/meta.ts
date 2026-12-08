// textmode-js example: Live canvas texture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live canvas texture',
  summary:
    'Four glowing balls are painted on an ordinary 2D canvas every frame, and createTexture() turns that canvas into a TextmodeTexture that image() converts to characters. The texture follows its source on its own, so any canvas pipeline can feed textmode.js.',
  section: 'Media Sources',
  tags: ['createTexture', 'TextmodeTexture', 'image', 'characters'],
  docs: ['repo/docs/media-sources.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
