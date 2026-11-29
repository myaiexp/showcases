// dotlottie example: Increment, Decrement, Toggle, Reset and the Set actions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Increment, Decrement, Toggle, Reset and the Set actions',
  summary:
    'Click the three squares: left runs Decrement and SetString, middle runs Toggle, right runs Increment by 2. Leaving the canvas runs Reset and SetBoolean. The page just listens for the input-change events and shows the numbers.',
  section: 'State machines',
  tags: ['Increment', 'Decrement', 'Toggle', 'Reset', 'SetBoolean', 'SetString', 'SetNumeric', 'stateMachineNumericInputValueChange'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
