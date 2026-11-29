// dotlottie example: OnComplete and OnLoopComplete
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'OnComplete and OnLoopComplete',
  summary:
    'Interactions are not only for pointers. `OnComplete` fires when a named state finishes its last playback, `OnLoopComplete` after each pass of a looping one. Here the intro\'s OnComplete fires the event that starts the loop, and loop passes are counted until a guard ends the run.',
  section: 'State machines',
  tags: ['OnComplete', 'OnLoopComplete', 'stateName', 'loopCount', 'Increment', 'final'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
