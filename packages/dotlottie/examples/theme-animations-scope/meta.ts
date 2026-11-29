// dotlottie example: Scoping a rule to one animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scoping a rule to one animation',
  summary:
    'A .lottie can hold several animations. A rule\'s `animations` list limits it to those ids: the same theme sent to two players recolours the ring only in the one whose animation is named.',
  section: 'Themes',
  tags: ['setTheme', 'animations', 'zipDotLottie', 'animationId'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
