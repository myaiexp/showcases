// party-js example: Confetti colors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti colors",
  summary:
    "Switch between a list of colour strings, a gradient() sampler and randomHue() with different lightness and chroma. A list is picked from per piece; a sampler is evaluated per piece.",
  section: "Confetti",
  tags: ['confetti', 'colors', 'gradient', 'randomHue'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
    'repo/docs/src/content/docs/migrating-from-v2.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
