// univer example: Log executed commands
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Log executed commands',
  summary: 'Event.CommandExecuted fires after each command with its id, type and params. The log shows the commands behind every edit and selection.',
  section: 'Commands and events',
  tags: ['Event.CommandExecuted', 'Enum.CommandType', 'addEvent'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
