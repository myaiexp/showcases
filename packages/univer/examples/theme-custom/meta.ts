// univer example: Custom theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom theme",
  summary: "A theme is the default theme with some tokens overridden: { ...defaultTheme, primary: { ...defaultTheme.primary, 500: ... } }. It goes to createUniver's theme option, or to setTheme later. The example builds a palette from a hue and runs in its own frame.",
  section: "Themes",
  tags: ['theme', 'defaultTheme', 'setTheme', 'Theme', 'createUniver'],
  docs: [
    'pages/docs-univer-ai/guides/fundamentals/ui/themes-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
