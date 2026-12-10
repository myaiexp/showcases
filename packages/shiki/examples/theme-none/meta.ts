// shiki example: The 'none' theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The 'none' theme",
  summary:
    "Ask for a theme that does not exist and fall back to 'none': the code keeps Shiki's markup (pre, lines, spans) but gets no colours, ready for your own CSS. The docs suggest exactly this for theme names that come from users.",
  section: "Themes",
  tags: ["codeToHtml", "theme: 'none'", "bundledThemes"],
  docs: ["repo/docs/themes.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
