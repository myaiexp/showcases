// univer example: Watch document commands
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Watch document commands",
  summary: "addEvent(CommandExecuted) reports every command a document edit runs, with its id. The readout lists the commands behind each Facade call.",
  section: "Docs",
  tags: ['addEvent', 'CommandExecuted', 'BeforeCommandExecute', 'executeCommand'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/features/core/general-api-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
