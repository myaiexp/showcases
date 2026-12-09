// blockly example: Custom Connection Checker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Connection Checker',
  summary:
    'A registered IConnectionChecker that subclasses the default one and overrides doTypeChecks, so an \'Integer\' output also fits a \'Number\' input. The workspace opts in through the plugins option.',
  section: 'Connections',
  tags: ['ConnectionChecker', 'doTypeChecks', 'registry.register', 'Type.CONNECTION_CHECKER', 'plugins.connectionChecker'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection_checker.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
