// blockly example: Continuous Toolbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Continuous Toolbox",
  summary: "All categories are laid out in a single scrolling flyout with labels, and clicking a category scrolls to it. The plugin replaces some default classes page-wide, so they are put back right after the workspace is created.",
  section: "Toolbox Plugins",
  tags: ["@blockly/continuous-toolbox","registerContinuousToolbox","plugins.toolbox","plugins.flyoutsVerticalToolbox","plugins.metricsManager","ContinuousToolbox"],
  docs: [
    "repo/packages/plugins/continuous-toolbox/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
