// hyperframes example: News lower third and ticker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'News lower third and ticker',
  summary:
    'A broadcast overlay: the name strap is a clip from 0.8 s to 6.4 s whose red bar grows and whose white box wipes open with a clip-path tween, over a slowly pushed-in CSS skyline, a blinking LIVE tag and a ticker that scrolls a fixed distance over the whole film. Every moving part is a tween on one timeline, so the strap is exactly as open at 1.1 s in a render as in the preview.',
  section: 'Highlights',
  tags: ['class="clip"', 'data-start', 'data-duration', 'clipPath', 'repeat', 'ease: "none"', 'lower third'],
  docs: [
    'repo/docs/guides/gsap-animation.mdx',
    'repo/docs/concepts/data-attributes.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
