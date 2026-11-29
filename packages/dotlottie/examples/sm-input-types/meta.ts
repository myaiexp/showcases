// dotlottie example: Boolean, Numeric, String and Event inputs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Boolean, Numeric, String and Event inputs',
  summary:
    'A machine written in code and loaded with `stateMachineLoadData` on an animation written in code. Each input type is read by a different guard: a String picks hover, a Boolean and a Numeric must both pass for press, and an Event ends the run. Set them from the page with the typed setters.',
  section: 'State machines',
  tags: ['stateMachineLoadData', 'stateMachineSetBooleanInput', 'stateMachineSetNumericInput', 'stateMachineSetStringInput', 'stateMachineFireEvent', 'guards'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
