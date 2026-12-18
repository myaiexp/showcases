// dotlottie example: Mood slider with tweened transitions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mood slider with tweened transitions',
  summary:
    'A face with five moods, each a marker segment and a state. Pressing a face layer or moving the slider sets the numeric input `rating`; the GlobalState’s Tweened transitions ease from one mood to the next instead of cutting.',
  section: 'Highlights',
  tags: ['stateMachineSetNumericInput', 'Tweened', 'GlobalState', 'PointerDown layerName', 'stateMachineTransition', 'stateMachineNumericInputValueChange'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
