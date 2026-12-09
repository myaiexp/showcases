// ag-charts example: Checking Registered Modules
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Checking Registered Modules',
  summary:
    'chart.isModuleRegistered asks whether a module is available to a chart, whether it was passed in modules or registered globally. The caption checks the modules this chart was given, two Community modules the page registered globally, and an Enterprise module nobody registered.',
  section: 'Getting Started',
  tags: ['isModuleRegistered', 'modules'],
  docs: [
    `${D}/module-registry/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
