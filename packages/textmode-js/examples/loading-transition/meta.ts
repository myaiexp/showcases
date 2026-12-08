// textmode-js example: Loading screen transition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loading screen transition',
  summary:
    'The default loading screen is held for a moment, then leaves with a fade or with no transition at all, as set by loadingScreen.transition and transitionDuration. Replay builds a fresh sketch so you can compare the options.',
  section: 'Loading and Errors',
  tags: ['loadingScreen', 'transition', 'transitionDuration', 'setup'],
  docs: ['repo/docs/loading-and-errors.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
