// dotlottie example: setGradientSlot and colorStopCount
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'setGradientSlot and colorStopCount',
  summary:
    'A gradient slot takes a flat array of numbers: four per colour stop (offset, r, g, b), optionally followed by two per opacity stop (offset, alpha). `colorStopCount` says where the colours end. Three stops, four, with or without opacity: one call each.',
  section: 'Slots',
  tags: ['setGradientSlot', 'colorStopCount', 'gradient slot', 'opacity stops'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
