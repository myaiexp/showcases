// An atlas is a JSON of named frame rectangles over one image
import { Application, TextureAtlas, Sprite } from 'melonjs';
import { heroSheet, HERO_FRAME, HERO_FRAMES } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

const NAMES = ['walk_0', 'walk_1', 'walk_2', 'walk_3', 'idle_0', 'idle_1', 'jump', 'hit'];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // The JSON-array layout: one entry per region, plus meta.size. Written by hand here.
  const json = {
    meta: { app: 'handwritten', size: { w: HERO_FRAME * HERO_FRAMES, h: HERO_FRAME } },
    frames: NAMES.map((filename, i) => ({
      filename,
      frame: { x: i * HERO_FRAME, y: 0, w: HERO_FRAME, h: HERO_FRAME },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: HERO_FRAME, h: HERO_FRAME },
      sourceSize: { w: HERO_FRAME, h: HERO_FRAME },
    })),
  };
  const atlas = new TextureAtlas(json, heroSheet());

  // One sprite per region, by name.
  NAMES.forEach((name, i) => {
    const s = atlas.createSpriteFromName(name);
    s.pos.set(40 + (i % 4) * 130, 45 + Math.floor(i / 4) * 65);
    s.scale(2, 2);
    app.world.addChild(s, 1);
  });

  // An animation built from region names instead of indices.
  const walker: Sprite = atlas.createAnimationFromName(['walk_0', 'walk_1', 'walk_2', 'walk_3']);
  walker.addAnimation('walk', ['walk_0', 'walk_1', 'walk_2', 'walk_3'], 120);
  walker.setCurrentAnimation('walk');
  walker.pos.set(240, 160);
  walker.scale(1.6, 1.6);
  app.world.addChild(walker, 2);
  stage.caption('createSpriteFromName for each region; createAnimationFromName at the bottom');
});
