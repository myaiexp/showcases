// party-js example: finished results
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "finished results",
  summary:
    "Three streams end three ways: by themselves, with end(), with stop(). The log shows the finished promise: \"completed\" for the first two, \"stopped\" for stop().",
  section: "How effects work",
  tags: ['createEffect', 'Effect', 'finished', 'EffectResult', 'end', 'stop'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/effects/effect.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
