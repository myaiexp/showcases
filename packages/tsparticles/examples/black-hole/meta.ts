// tsparticles example: An emitter feeding a black hole
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'An emitter feeding a black hole',
  summary:
    'Two emitters fire streams past the centre, and an absorber in the middle bends them into curves, swallowing the ones that come too close and growing as it feeds. Drag it to steer the streams.',
  section: 'Highlights',
  tags: [
    'emitters',
    'emitters.direction',
    'emitters.rate',
    'absorbers',
    'absorbers.destroy',
    'absorbers.size.density',
    'absorbers.draggable',
    'life',
  ],
  docs: [
    'repo/markdown/Options/Plugins/Emitters.md',
    'repo/markdown/Options/Plugins/Absorbers.md',
    'repo/plugins/absorbers/README.md',
    'repo/plugins/emitters/README.md',
    'repo/markdown/Options/Particles/Life.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
