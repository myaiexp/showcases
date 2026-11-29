// dotlottie example: FireCustomEvent talks to the page
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FireCustomEvent talks to the page',
  summary:
    'A `FireCustomEvent` action sends a string out of the machine, and the page hears it as `stateMachineCustomEvent`. The machine stays declarative: it only says what happened, and the page decides what to do, here by writing into a list and changing the page background colour.',
  section: 'State machines',
  tags: ['FireCustomEvent', 'stateMachineCustomEvent', 'eventName'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
