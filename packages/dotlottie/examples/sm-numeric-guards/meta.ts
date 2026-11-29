// dotlottie example: Guard conditions and $-prefixed compareTo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Guard conditions and $-prefixed compareTo',
  summary:
    'A Numeric guard offers six condition types, and its `compareTo` can be a number or a `$`-prefixed name that reads another input, so the threshold itself can change at runtime. Pick the condition, the threshold mode and the values; the machine rebuilds around the choice.',
  section: 'State machines',
  tags: ['Numeric guard', 'conditionType', 'compareTo', '$input reference', 'stateMachineLoadData'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
