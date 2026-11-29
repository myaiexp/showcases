// dotlottie example: entryActions and exitActions on states
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'entryActions and exitActions on states',
  summary:
    'A state can run actions on the way in and on the way out. These two states count their own entries and exits with Increment, so the tallies move on every click, and the initial state counts once at start. A GlobalState\'s own entry actions did not run in 0.83.2.',
  section: 'State machines',
  tags: ['entryActions', 'exitActions', 'Increment', 'GlobalState', 'stateMachineStateEntered'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
