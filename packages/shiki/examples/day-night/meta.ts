// shiki example: Day and night wipe
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day and night wipe',
  summary:
    'A line sweeps across the code and turns it from GitHub Light to GitHub Dark as it passes. Both colours of every token are in one dual-theme render (light inline, dark as a CSS variable), so switching is a CSS class on a parent, with no second highlight.',
  section: 'Highlights',
  tags: ['codeToHtml', 'themes', '--shiki-dark', 'class-based dark mode'],
  docs: ['repo/docs/guide/dual-themes.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
