// dotlottie example: A quiz that listens to named layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A quiz that listens to named layers',
  summary:
    'shapes-sm.lottie scopes interactions to layers A, B and C. Hovering a shape plays its hover segment; clicking records a String input, `answer`, and a guard compares it with the right one, so only the star leads to the `correct` state.',
  section: 'State machines',
  tags: ['PointerEnter layerName', 'Click layerName', 'SetString', 'String guard', 'stateMachineGetStringInput'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
