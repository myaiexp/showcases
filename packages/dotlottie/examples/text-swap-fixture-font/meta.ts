// dotlottie example: Re-fonting an existing text animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Re-fonting an existing text animation',
  summary:
    'text.json asks for Impact, a font that is not shipped, so it first draws in the fallback face. Its text layer is a slot, `my_text`, so `setTextSlot` can pick a registered family and a new string without touching the file; the remaining fields keep their values.',
  section: 'Text and fonts',
  tags: ['setTextSlot', 'registerFont', 'getSlot', 'text slot', 'fallback font'],
  docs: [
    'repo/docs/text.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
