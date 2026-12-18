// dotlottie example: Generative bloom written in code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Generative bloom written in code',
  summary:
    'No file at all: a seed picks petal count, palette and proportions, and the code writes the Lottie JSON (a repeater of gradient petals, a ring with animated trim paths, a pulsing core). load() swaps each new flower in, and colour slots recolour it while it plays.',
  section: 'Highlights',
  tags: ['data', 'load', 'setColorSlot', 'getSlotIds', 'repeater', 'trim paths', 'gradient fill', 'sid'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'pages/docs-lottiefiles-com/en/format/lottie-json/specification-md.md',
    'repo/docs/shapes.md',
    'repo/docs/helpers.md',
    'repo/schema/shapes/repeater.json',
    'repo/schema/shapes/trim-path.json',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
