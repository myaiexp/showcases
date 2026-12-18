// dotlottie example: Star rating driven by a state machine
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Star rating driven by a state machine',
  summary:
    'A .lottie file that carries its own logic: clicking a star layer sets the numeric input `rating`, a GlobalState sends the machine to that star’s state, and the state plays its marker. The page only loads and starts the machine.',
  section: 'Highlights',
  tags: ['stateMachineLoad', 'stateMachineStart', 'stateMachineGetNumericInput', 'stateMachineStateEntered', 'stateMachineGet', 'Click layerName', 'GlobalState', 'SetNumeric'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
