// univer example: Toggle dark mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Toggle dark mode",
  summary: "toggleDarkMode(true) and (false) switch the running editor between dark and light, and isDarkMode() reads it. The class is set on the page's root element, so the example runs in its own frame.",
  section: "Themes",
  tags: ['toggleDarkMode', 'isDarkMode', 'darkMode', 'getCurrentTheme'],
  docs: [
    'pages/docs-univer-ai/guides/fundamentals/ui/themes-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
