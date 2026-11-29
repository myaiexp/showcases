// dotlottie example: A final state ends the machine
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A final state ends the machine',
  summary:
    'A PlaybackState with `final: true` has no way out: once the machine enters it, the status reads Stopped, `isStateMachineRunning` goes false and a `stateMachineStop` event fires. Starting the machine again begins from the initial state.',
  section: 'State machines',
  tags: ['final', 'stateMachineGetStatus', 'isStateMachineRunning', 'stateMachineStop', 'stateMachineStart'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
