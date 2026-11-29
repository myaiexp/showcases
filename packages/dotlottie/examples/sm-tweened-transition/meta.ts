// dotlottie example: Tweened or Transition with a duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tweened or Transition with a duration',
  summary:
    'The spec spells the animated transition `type: "Tweened"`; the JS guide writes `type: "Transition"` with a `duration`. Two copies of one machine run side by side with each spelling and report how long a state change took. Only Tweened waits; the other cuts at once.',
  section: 'State machines',
  tags: ['Tweened', 'Transition', 'duration', 'easing', 'stateMachineStateExit', 'stateMachineStateEntered'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
