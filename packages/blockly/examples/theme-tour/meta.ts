// blockly example: Theme Tour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Theme Tour',
  summary:
    'A class-average program in six block styles, recoloured live with setTheme: Classic, the Modern, Dark, High-contrast and two colour-blind plugin themes, and a custom neon theme made with defineTheme (block, category and component styles, a font and start hats).',
  section: 'Highlights',
  tags: ['Theme.defineTheme', 'setTheme', 'blockStyles', 'categoryStyles', 'componentStyles', 'fontStyle', 'startHats', 'categorystyle', 'Themes.Classic'],
  docs: [
    'repo/packages/docs/docs/guides/configure/appearance/themes.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/category.mdx',
    'repo/packages/docs/docs/guides/configure/colour-a11y.mdx',
    'repo/packages/plugins/theme-modern/README.md',
    'repo/packages/plugins/theme-dark/README.md',
    'repo/packages/plugins/theme-highcontrast/README.md',
    'repo/packages/plugins/theme-deuteranopia/README.md',
    'repo/packages/plugins/theme-tritanopia/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
