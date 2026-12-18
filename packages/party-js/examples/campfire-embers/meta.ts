// party-js example: Campfire embers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Campfire embers',
  summary:
    'An endless stream with a live rate. Negative gravity and drag make embers rise at a capped speed, a flicker behavior kicks them sideways with ctx.rng scaled by dt, and a cooling behavior stores each ember’s start colour on init and blends it in Oklab towards ash-red with age, under scale() and fade().',
  section: 'Highlights',
  tags: ['gravity (negative)', 'drag', 'Behavior', 'BehaviorObject init', 'color()', 'Color', 'gradient stops', 'live rate', 'lighting: null'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/color/color.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
