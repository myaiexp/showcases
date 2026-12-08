// univer example: Official themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Official themes",
  summary: "setTheme(theme) switches between the official themes from @univerjs/presets (default, dark blue, green, orange, purple, red, yellow). The theme is written as CSS variables on the page's root, so the example runs in its own frame.",
  section: "Themes",
  tags: ['setTheme', 'defaultTheme', 'greenTheme', 'purpleTheme', 'redTheme', 'getCurrentTheme'],
  docs: [
    'pages/docs-univer-ai/guides/fundamentals/ui/themes-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
