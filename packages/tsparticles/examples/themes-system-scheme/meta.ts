// tsparticles example: Themes that follow the system scheme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Themes that follow the system scheme',
  summary:
    "A theme marked default for dark or light is applied to match the operating system's color scheme when auto is on; the caption reports which one this device asked for.",
  section: 'Root Options',
  tags: ['themes', 'themes.default.mode', 'themes.default.auto', 'themes.default.value'],
  docs: ['repo/markdown/Options/Themes.md', 'repo/markdown/Options/Plugins/Themes.md', 'repo/plugins/themes/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
