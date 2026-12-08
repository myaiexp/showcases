// number-flow example: Group Late Join
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Late Join',
  summary:
    'Flows appended to a <number-flow-group> after it exists join it when they connect: the group hears the bubbling number-flow-connect event. Pills are added and removed over time and the others slide in step; the readout logs each connect event.',
  section: 'Grouping',
  tags: ['number-flow-group', 'CONNECT_EVENT', 'number-flow-connect', 'append', 'remove'],
  docs: ['repo/packages/number-flow/src/group.ts', 'repo/packages/number-flow/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
