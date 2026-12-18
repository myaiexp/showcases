// hyperframes example: Code typing with a passing build
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Code typing with a passing build',
  summary:
    'An editor types a syntax-coloured function, then a passing test bar springs up as its own clip. Typing is one counter tween whose onUpdate shows the first N characters, and the caret blinks through a finite yoyo repeat, so the whole film is a function of the playhead: no timers, no requestAnimationFrame.',
  section: 'Highlights',
  tags: ['fromTo', 'onUpdate', 'repeat', 'yoyo', 'steps', 'class="clip"', 'determinism'],
  docs: [
    'repo/docs/concepts/determinism.mdx',
    'repo/docs/guides/gsap-animation.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
