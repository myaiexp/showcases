// GlowEffect and OutlineEffect: per-sprite post effects around the silhouette
import { Application, GlowEffect, OutlineEffect, Sprite, Tween } from 'melonjs';
import { paintOrb, paintSlime, paintTree } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  // Glow: a halo outside the silhouette. Width is in pixels of the sprite's own art.
  const orb = new Sprite(130, 180, { image: paintOrb(96, 200) });
  const glow = new GlowEffect(app.renderer, { color: [0.4, 0.8, 1, 1], width: 8, intensity: 1.5 });
  orb.addPostEffect(glow);

  // Outline: a crisp line around the edge. [r, g, b, a], each 0..1.
  const slime = new Sprite(320, 190, { image: paintSlime(128) });
  const outline = new OutlineEffect(app.renderer, { color: [1, 1, 1, 1], width: 3 });
  slime.addPostEffect(outline);

  // Both on one sprite: the first effect's result is read by the second.
  const tree = new Sprite(510, 180, { image: paintTree(120, 150) });
  tree.addPostEffect(new OutlineEffect(app.renderer, { color: [1, 0.9, 0.3, 1], width: 2 }));
  tree.addPostEffect(new GlowEffect(app.renderer, { color: [1, 0.8, 0.2, 0.7], width: 10 }));

  for (const [s, z] of [[orb, 1], [slime, 2], [tree, 3]] as const) app.world.addChild(s, z);
  // Bob the sprites so the card moves.
  for (const [s, i] of [[orb, 0], [slime, 1], [tree, 2]] as const) {
    new Tween(s.pos)
      .to({ y: s.pos.y - 24 }, { duration: 900 + i * 250, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
      .start();
  }

  slider(stage.bar, 'glow width', [0, 20, 1], 8, (v) => glow.setUniform('uGlowWidth', v));
  slider(stage.bar, 'outline width', [0, 8, 0.5], 3, (v) => outline.setWidth(v));
  stage.caption('GlowEffect, OutlineEffect, or both');
});
