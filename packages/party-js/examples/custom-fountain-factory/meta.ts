// party-js example: A reusable fountain()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A reusable fountain()",
  summary:
    "fountain(target, options) wraps createEffect and returns the Effect, like a built-in. Two buttons use it with different rates, colours and power.",
  section: "Custom effects",
  tags: ['createEffect', 'measureTarget', 'EffectTarget', 'Effect', 'pick'],
  docs: [
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
