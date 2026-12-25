// aframe example: componentchanged: listen for changes to an entity's components
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'componentchanged: listen for changes to an entity\'s components',
  summary:
    'A box that a component moves with setAttribute on every tick fires componentchanged for its position; the listener checks evt.detail.name and reads the new position. A button changes the colour, which reports the material component. The event is throttled, so it suits logging, not smooth reads.',
  section: 'Core API',
  tags: ['componentchanged', 'detail.name', 'position', 'setAttribute', 'tick'],
  docs: ['repo/docs/core/entity.md', 'repo/docs/core/component.md'],
  provenance: 'pure',
  added: '2026-11-15',
});
