// blockly example: Running Code With a Custom API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Running Code With a Custom API',
  summary:
    'Generated JavaScript runs in JS-Interpreter, a sandbox with no access to the page. The only way out is the functions you add: here a smart-home API with light and thermostat commands that update a live panel.',
  section: 'Running Code',
  tags: ['Interpreter', 'createNativeFunction', 'setProperty', 'REGEXP_MODE', 'run', 'workspaceToCode'],
  docs: [
    'repo/packages/docs/docs/guides/app-integration/run-code.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
