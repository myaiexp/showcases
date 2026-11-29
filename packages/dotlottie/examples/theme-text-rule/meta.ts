// dotlottie example: Text rule with the descriptive field names
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text rule with the descriptive field names',
  summary:
    'A Text rule uses the long field names (text, fontSize, fillColor, justify, tracking) rather than the Lottie text document\'s t, s, fc. It replaces the whole document: fields left out fall back to defaults, not to the animation\'s values.',
  section: 'Themes',
  tags: ['setThemeData', 'Text rule', 'ThemeTextDocument', 'registerFont'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/theming-md.md',
    'repo/docs/text.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
