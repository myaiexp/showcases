// shiki example: Inside a resolved theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inside a resolved theme",
  summary:
    "Open any bundled theme and see what Shiki made of it: its type, background and foreground, the editor colours it carries and its rules, each shown with its colour. getTheme returns the resolved theme object from a highlighter.",
  section: "Themes",
  tags: ["getTheme", "ThemeRegistrationResolved", "settings", "colors"],
  docs: ["repo/packages/types/src/highlighter.ts", "repo/packages/types/src/themes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
