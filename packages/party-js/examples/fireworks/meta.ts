// party-js example: Fireworks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fireworks',
  summary:
    'Three custom effects per rocket. The climb is a rate-driven stream whose position sampler reads ctx.index to place each spark higher than the last; the shell is a 110-spark burst along an Oklch gradient with gravity, drag and twinkle; a delayed burst adds a white crackle. Clicks are turned into canvas coordinates with measureTarget().',
  section: 'Highlights',
  tags: ['createEffect', 'schedule.rate', 'schedule.bursts', 'SamplerContext.index', 'cone', 'gradient', 'pick', 'twinkle', 'drag', 'gravity', 'measureTarget'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
    'repo/src/effects/target.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
