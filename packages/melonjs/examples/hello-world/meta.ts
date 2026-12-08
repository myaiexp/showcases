// melonjs example: Hello World: Application, init and a Text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hello World: Application, init and a Text',
  summary:
    'The bootstrap from the getting-started guide: a 640x360 Application, the mandatory await app.init(), and a centred Text added to app.world with a z. A Back.Out tween stamps it in and out.',
  section: 'Getting started',
  tags: ['Application', 'app.init', 'app.world.addChild', 'Text', 'Tween', 'Tween.Easing.Back'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-getting-started/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
