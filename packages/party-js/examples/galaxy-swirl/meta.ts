// party-js example: Galaxy swirl
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Galaxy swirl',
  summary:
    'A hand-written position sampler places stars on two spiral arms with ctx.rng and ctx.index, an init-only behavior colours each star by its distance with color(), and an orbit behavior sets the velocity from the position every step so inner stars lap outer ones. An initial burst plus an endless rate keep the disc full.',
  section: 'Highlights',
  tags: ['SamplerFn', 'SamplerContext', 'Behavior', 'BehaviorObject init', 'color()', 'oklch', 'schedule.bursts', 'rate', 'loops: Infinity'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
