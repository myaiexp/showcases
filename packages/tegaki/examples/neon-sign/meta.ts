// tegaki example: Neon Sign
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neon Sign',
  summary:
    'Hershey Script, a single-line plotter font, written as a neon sign: a paint plugin draws every stroke twice through next (a pink tube and a white-hot core), a plugin with steps uses its drawings as a clock to dim glyphs now and then, and two glowPlugins stacked light the glass.',
  section: 'Highlights',
  tags: ['paint', 'next', 'steps', 'idle', 'seededRandom', 'glowPlugin', 'pressure', 'loopGap', 'tegaki/fonts/hershey-script'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/generating.mdx',
    'repo/README.md',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
