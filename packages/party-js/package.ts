// party.js: confetti, sparkles and the 2D canvas particle engine behind them
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'party.js',
  npm: 'party-js',
  tagline:
    'Out-of-the-box confetti and sparkles, and the particle engine behind them: samplers, behaviors, shapes and lighting on a 2D canvas.',
  about:
    'party.js v3 is a rewrite: one call bursts confetti or sparkles out of an element, and createEffect() exposes the same engine for your own effects. An effect is an origin, a schedule of bursts and streams, a particleInit whose fields are samplers (range, normal, spread, pick, gradient, randomHue, cone, emitFrom), and a list of behaviors (gravity, drag with paper-like flutter, fade, scale, twinkle, or your own functions). Particles tumble in 3D and are lit in Oklab, then drawn flat with the Canvas 2D API as squares, circles, stars, polygons, Path2D outlines, text, images or your own drawing code. The simulation runs in fixed 1/120 s steps, so seeded effects replay identically. Here every effect draws on a canvas inside its own pane, never on the page-wide overlay, and pictures are painted in code.',
  category: 'Animation',
  homepage: 'https://party.js.org',
  docsUrl: 'https://party.js.org/introduction/',
  repo: 'https://github.com/yiliansource/party-js',
  added: '2026-11-29',
  // The Highlights open on what the engine can build beyond a single burst.
  lead: [
    'fireworks',
    'snowfall',
    'like-button-hearts',
    'cursor-light',
    'coin-shower',
    'campfire-embers',
  ],
  // Highlights first, then the docs' sidebar order: getting started, effects, concepts, guides,
  // migrating from v2.
  sections: [
    'Highlights',
    'Quickstart',
    'Confetti',
    'Sparkles',
    'How effects work',
    'Samplers and randomness',
    'Behaviors',
    'Shapes',
    'Colors and lighting',
    'Custom effects',
    'Migrating from v2',
  ],
});
