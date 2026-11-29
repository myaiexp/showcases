// party-js example: Drawing on your own canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Drawing on your own canvas",
  summary:
    "An effect draws on a canvas of its own inside a dashed box, so particles are clipped at its edge. measureTarget(button, canvas) converts the button to that canvas coordinates.",
  section: "Custom effects",
  tags: ['createEffect', 'canvas', 'measureTarget', 'emitFrom'],
  docs: [
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
