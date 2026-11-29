// dotlottie example: A theme that follows prefers-color-scheme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A theme that follows prefers-color-scheme',
  summary:
    'The docs\' system-theme recipe: `matchMedia(\'(prefers-color-scheme: dark)\')` picks between two packed themes, and a change listener switches them live. Cards cannot read your settings, so they cycle instead.',
  section: 'Themes',
  tags: ['setTheme', 'matchMedia', 'prefers-color-scheme'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
