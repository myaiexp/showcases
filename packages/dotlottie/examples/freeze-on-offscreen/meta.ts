// dotlottie example: Freeze when offscreen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Freeze when offscreen",
  summary:
    "renderConfig.freezeOnOffscreen (default true) stops a player\'s frame loop while its canvas is scrolled out of view and resumes it on return. Eight players sit in a scroller; the count shows how many are running, and a checkbox turns the option off.",
  section: "Performance",
  tags: ['freezeOnOffscreen', 'isFrozen', 'freeze', 'unfreeze'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
