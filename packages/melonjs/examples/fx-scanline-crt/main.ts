// ScanlineEffect on the camera: scanlines, barrel curvature and corner vignette
import { Application, ScanlineEffect, Sprite, Tween } from 'melonjs';
import { paintOrb, paintScene } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  app.world.addChild(new Sprite(320, 180, { image: paintScene(640, 360) }), 1);
  // A bouncing orb, so the scanlines have something moving under them.
  const orb = new Sprite(120, 250, { image: paintOrb(56, 340) });
  app.world.addChild(orb, 2);
  new Tween(orb.pos)
    .to({ x: 520 }, { duration: 2200, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
    .start();

  // All three options are on the constructor; each has a setter for live changes.
  const crt = new ScanlineEffect(app.renderer, { opacity: 0.3, curvature: 0.02, vignetteStrength: 0.3 });
  app.viewport.addPostEffect(crt);

  slider(stage.bar, 'opacity', [0, 1, 0.01], 0.3, (v) => crt.setOpacity(v));
  slider(stage.bar, 'curvature', [0, 0.06, 0.002], 0.02, (v) => crt.setCurvature(v));
  slider(stage.bar, 'vignette', [0, 1, 0.01], 0.3, (v) => crt.setVignetteStrength(v));
  stage.caption('ScanlineEffect { opacity, curvature, vignetteStrength }');
});
