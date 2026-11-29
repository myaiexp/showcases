// party-js example: Following a moving element
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Following a moving element",
  summary:
    "A sliding badge trails twinkling stars. The effect origin is a function, () => measureTarget(badge, canvas).origin, read every frame, so the whole effect moves with it.",
  section: "Custom effects",
  tags: ['createEffect', 'origin', 'measureTarget', 'twinkle', 'Live'],
  docs: [
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
