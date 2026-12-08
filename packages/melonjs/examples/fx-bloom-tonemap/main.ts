// BloomEffect then ToneMappingEffect on the camera, over additive light blobs
import { Application, BloomEffect, Sprite, ToneMappingEffect, Tween } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#05060c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#05060c');

  // Soft light blobs: white-hot centres that fade out, drawn additively so they pile up.
  const [blob, g] = makeCanvas(96, 96);
  const grad = g.createRadialGradient(48, 48, 2, 48, 48, 46);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.25, '#ffd27a');
  grad.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 96, 96);

  for (let i = 0; i < 6; i++) {
    const light = new Sprite(110 + i * 85, 180, { image: blob });
    light.blendMode = 'additive';
    app.world.addChild(light, 1);
    new Tween(light.pos)
      .to({ y: 120 + (i % 2) * 120 }, { duration: 1400 + i * 170, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
      .start();
  }

  // Bloom first: it spreads whatever is above its threshold.
  const bloom = new BloomEffect(app.renderer, { threshold: 0.6, intensity: 1, radius: 4 });
  app.viewport.addPostEffect(bloom);
  // The tone map goes last: the bloom sum is compressed, not clipped flat.
  const tone = new ToneMappingEffect(app.renderer, { mode: 'aces', exposure: 1.4 });
  app.viewport.addPostEffect(tone);

  slider(stage.bar, 'threshold', [0, 1, 0.01], 0.6, (v) => bloom.setThreshold(v));
  slider(stage.bar, 'radius', [0, 12, 0.5], 4, (v) => bloom.setRadius(v));
  slider(stage.bar, 'intensity', [0, 3, 0.05], 1, (v) => bloom.setIntensity(v));
  slider(stage.bar, 'exposure', [0.3, 3, 0.05], 1.4, (v) => tone.setExposure(v));
  toggle(stage.bar, 'tone map', true, (on) => (tone.enabled = on));
  stage.caption('BloomEffect + ToneMappingEffect, last');
});
