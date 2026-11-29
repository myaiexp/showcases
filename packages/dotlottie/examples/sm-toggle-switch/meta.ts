// dotlottie example: A toggle switch: Boolean input and PointerDown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A toggle switch: Boolean input and PointerDown',
  summary:
    'The toggle.lottie fixture has one Boolean input, `OnOffSwitch`. A PointerDown interaction runs a Toggle action, and two guarded transitions play the switch forward (speed 2) or in reverse. The page only loads the machine and reads the input back.',
  section: 'State machines',
  tags: ['stateMachineLoad', 'stateMachineGetBooleanInput', 'Toggle', 'PointerDown', 'Boolean guard'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
