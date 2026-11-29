// dotlottie example: A smiley slider with tweened transitions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A smiley slider with tweened transitions',
  summary:
    'Five faces set the Numeric input `rating` on PointerDown. A GlobalState watches it and moves to the matching mood through Tweened transitions of half a second each, so the slider handle glides instead of jumping.',
  section: 'State machines',
  tags: ['stateMachineSetNumericInput', 'Tweened', 'GlobalState', 'Numeric guard', 'segment'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
