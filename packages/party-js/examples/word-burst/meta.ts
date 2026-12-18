// party-js example: Word burst
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word burst',
  summary:
    'A burst with one particle per letter: position and shape are samplers that read ctx.index, so the letters spawn as text shapes in a row. A hold behavior stashes each letter’s sampled velocity and spin on init and gives them back after 0.9 s, when the word blows apart and tumbles under lighting.',
  section: 'Highlights',
  tags: ['text shape', 'font', 'SamplerFn', 'SamplerContext.index', 'BehaviorObject', 'randomHue', 'randomSpin', 'cone'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/shapes/text.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
