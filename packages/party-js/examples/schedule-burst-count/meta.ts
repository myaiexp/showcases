// party-js example: Burst count sampler
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Burst count sampler",
  summary:
    "Five loops of one burst each, whose count is a function of ctx.index (the loop number), so each loop emits more. The caption shows each sampled value.",
  section: "How effects work",
  tags: ['createEffect', 'schedule.loops', 'schedule.duration', 'EmissionBurst.count', 'SamplerContext.index'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/emitter/schedule.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
