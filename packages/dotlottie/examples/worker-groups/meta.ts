// dotlottie example: Spread players over named workers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Spread players over named workers",
  summary:
    "All DotLottieWorker players share one worker unless given a workerId. Four players here are split over two named workers, so each pair renders on its own thread.",
  section: "Performance",
  tags: ['DotLottieWorker', 'workerId'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/web-worker-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
