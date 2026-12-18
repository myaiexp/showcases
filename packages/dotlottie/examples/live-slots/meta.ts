// dotlottie example: Live restyling through slots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live restyling through slots',
  summary:
    'A loader badge written in code whose fill gradient, accent colour, stroke width, ring scale and label are slots. Each control writes one slot while the animation plays: a keyframed colour, a two-stop gradient, a scalar, a vector and a partial text document in a registered font.',
  section: 'Highlights',
  tags: ['setColorSlot', 'setGradientSlot', 'setScalarSlot', 'setVectorSlot', 'setTextSlot', 'getSlotIds', 'getSlotType', 'registerFont'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'repo/docs/helpers.md',
    'repo/docs/text.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
