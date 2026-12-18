// tsParticles: configurable particle, confetti and fireworks animations on a 2D canvas
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'tsParticles',
  npm: '@tsparticles/engine',
  tagline:
    'Particle animations from one options object: links, emitters, absorbers, noise paths, masks, confetti and fireworks, with hover and click interactions, all on a 2D canvas.',
  about: [
    'tsParticles draws particles on a canvas from a JSON-like options object passed to tsParticles.load(). The engine is small; shapes, movement paths, updaters, interactions and plugins come as separate packages that register into the one page-wide engine, and @tsparticles/all registers every one of them.',
    'Registration closes when the engine initialises, so this gallery registers @tsparticles/all, the 22 official presets, eight palettes and the confetti, fireworks, ribbons and particles bundles once per page before any example loads. Examples that register a shape, preset or plugin of their own run on a fresh engine inside an iframe.',
    'Everything is drawn in code or from data: URLs, so nothing is fetched.',
  ].join(' '),
  category: 'Animation',
  homepage: 'https://particles.js.org',
  docsUrl: 'https://particles.js.org/docs/',
  repo: 'https://github.com/tsparticles/tsparticles',
  added: '2026-12-09',
  // The Highlights open on what tsParticles does best, strongest first.
  lead: [
    'silk-smoke',
    'text-mask',
    'fireworks-night',
    'light-in-the-dark',
    'galaxy',
    'fluid-pool',
    'black-hole',
    'logo-outline',
    'constellation-network',
    'contagion',
    'confetti-cannon',
  ],
  // Highlights first, then the docs' own order: getting started (README, engine, Container),
  // the root options (Options.md), the particle options (Options/Particles), interactivity,
  // then the plugin families the repo is organised by (shapes, paths, effects, plugins),
  // the one-call bundles, presets and palettes, and Plugins.md's customisation guide last.
  sections: [
    'Highlights',
    'Getting Started',
    'Root Options',
    'Particles',
    'Movement',
    'Animation',
    'Interactivity',
    'Shapes',
    'Paths',
    'Effects',
    'Plugins',
    'Bundles',
    'Presets',
    'Palettes',
    'Customization',
  ],
});
