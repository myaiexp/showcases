// dotlottie example: Interactions scoped to a named layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interactions scoped to a named layer',
  summary:
    'Every pointer interaction accepts a `layerName`. Three squares called left, middle and right each have their own PointerEnter; the machine hit-tests the layer\'s shape, so hovering the gaps does nothing. Leaving the whole canvas sends everything back to rest.',
  section: 'State machines',
  tags: ['layerName', 'PointerEnter', 'PointerExit', 'Fire', 'GlobalState', 'stateMachinePostPointerEnterEvent'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
