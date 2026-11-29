// dotlottie example: A live state-machine trace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A live state-machine trace',
  summary:
    'The star-rating fixture again, seen from the outside: every transition, state entry and exit, input change and fired event is logged as it happens, with the elapsed time, using the machine\'s own events.',
  section: 'State machines',
  tags: ['stateMachineTransition', 'stateMachineStateEntered', 'stateMachineStateExit', 'stateMachineNumericInputValueChange', 'stateMachineInputFired', 'stateMachineStart'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
