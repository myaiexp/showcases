// dotlottie example: A .lottie file assembled in the page
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A .lottie file assembled in the page',
  summary:
    'Everything a .lottie can carry, made in code and zipped in memory: a manifest, two animations written as Lottie JSON, two themes on a shared slot, and a state machine whose Click toggles between the scenes and applies a theme on entering each.',
  section: 'Highlights',
  tags: ['data (ArrayBuffer)', 'manifest', 'stateMachineLoad', 'activeAnimationId', 'activeThemeId', 'SetTheme', 'Toggle', 'PlaybackState animation'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'repo/docs/shapes.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
