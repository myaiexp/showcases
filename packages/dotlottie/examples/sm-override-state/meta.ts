// dotlottie example: Forcing a state with stateMachineOverrideState
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Forcing a state with stateMachineOverrideState',
  summary:
    '`stateMachineOverrideState(name, immediate)` moves the machine to any state from the page, bypassing guards: handy for tests, a debug panel or restoring saved UI. It returns false for a name the machine does not have.',
  section: 'State machines',
  tags: ['stateMachineOverrideState', 'stateMachineGetCurrentState', 'stateMachineStateEntered'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
