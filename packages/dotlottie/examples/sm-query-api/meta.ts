// dotlottie example: Asking a running machine about itself
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Asking a running machine about itself',
  summary:
    'Status, current state, active id, the pointer listeners it registered, its inputs and its definition JSON can all be read back. `stateMachineGetInputs()` returns a flat list of name and type pairs that includes a built-in `@elapsedTime`, not just names.',
  section: 'State machines',
  tags: ['stateMachineGetStatus', 'stateMachineGetCurrentState', 'stateMachineGetActiveId', 'stateMachineGetListeners', 'stateMachineGetInputs', 'stateMachineGet'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
