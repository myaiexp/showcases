// dotlottie example: Hover in and out with Event inputs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hover in and out with Event inputs',
  summary:
    'hover.lottie turns pointer enter and exit into two Event inputs. A GlobalState listens for them and plays the animation forward on enter and in reverse on exit. The ghost pointer in the card does what your mouse does in the full view.',
  section: 'State machines',
  tags: ['stateMachineLoad', 'PointerEnter', 'PointerExit', 'Fire', 'Event guard'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines/examples-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
