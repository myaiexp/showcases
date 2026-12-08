// univer example: Lifecycle stages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lifecycle stages',
  summary: 'The sheet fills in as Univer passes Starting, Ready, Rendered and Steady, timed from createUniver. addEvent(Event.LifeCycleChanged) and getCurrentLifecycleStage do it.',
  section: 'Getting started',
  tags: ['addEvent', 'Event.LifeCycleChanged', 'getCurrentLifecycleStage', 'Enum.LifecycleStages'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/getting-started/lifecycle-md.md',
    'pages/docs-univer-ai/guides/sheets/getting-started/facade-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
