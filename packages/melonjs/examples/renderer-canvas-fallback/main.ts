// video.CANVAS: sprites, text, blends and lights draw; shader effects stay disabled, guarded
import { Application, Light2d, ShaderEffect, Sprite, state, Text, Tween, VignetteEffect, video } from 'melonjs';
import { makeCanvas, paintOrb, paintScene } from '../../shared/art-props.ts';
import { melonExample } from '../../shared/frame.ts';

// A load-bearing effect: this shader PAINTS the gradient, the carrier texture is just a white box.
const painter = `
vec4 apply(vec4 color, vec2 uv) {
    return vec4(uv.x, 0.4 + 0.5 * uv.y, 1.0 - uv.x, 1.0);
}
`;

export default melonExample(import.meta.url, async (stage) => {
  // Override the pinned backend AFTER the spread: this example is about Canvas.
  const app = new Application(640, 360, { ...stage.settings, renderer: video.CANVAS, backgroundColor: '#101820' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#101820');

  app.world.addChild(new Sprite(320, 180, { image: paintScene(640, 360) }), 1);

  // Additive blending and the Light2d glow both work on Canvas.
  const orb = new Sprite(120, 220, { image: paintOrb(90, 30) });
  orb.blendMode = 'additive';
  app.world.addChild(orb, 2);
  new Tween(orb.pos).to({ x: 520 }, { duration: 2400, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();
  const darkness = state.current()?.ambientLight;
  darkness?.parseCSS('#0a0a2066');
  app.world.addChild(new Light2d(320, 170, 120, 120, '#ffd9a0', 0.6), 3);

  // Decorative effect: let it no-op. enabled is false and nothing throws.
  const vignette = new VignetteEffect(app.renderer);
  app.viewport.addPostEffect(vignette);

  // Load-bearing effect: guard the carrier, or a white box shows where the shader should paint.
  const effect = new ShaderEffect(app.renderer, painter);
  if (effect.enabled) {
    const carrier = new Sprite(540, 80, { image: makeCanvas(2, 2)[0] });
    carrier.scale(80, 50);
    carrier.addPostEffect(effect);
    app.world.addChild(carrier, 4);
  } else {
    // The fallback: paint the same gradient on the 2D side.
    const [canvas, g] = makeCanvas(80, 50);
    const grad = g.createLinearGradient(0, 0, 80, 0);
    grad.addColorStop(0, '#0066ff');
    grad.addColorStop(1, '#ff00cc');
    g.fillStyle = grad;
    g.fillRect(0, 0, 80, 50);
    app.world.addChild(new Sprite(540, 80, { image: canvas }), 4);
  }

  // "none" (replace, alpha included) is the one blend mode Canvas cannot express.
  const applied = app.renderer.setBlendMode('none') as unknown;
  app.renderer.setBlendMode('normal');
  const rows = [
    `renderer.type: ${app.renderer.type}`,
    `shaderLanguage: ${app.renderer.shaderLanguage}`,
    `supportsDepthBuffer: ${app.renderer.supportsDepthBuffer}`,
    `vignette.enabled: ${vignette.enabled}`,
    `setBlendMode('none') gives: ${String(applied)}`,
  ];
  app.world.addChild(new Text(16, 16, { font: 'monospace', size: 14, fillStyle: '#ffffff', strokeStyle: '#000000', lineWidth: 4, textBaseline: 'top', text: rows.join('\n') }), 10);
  stage.caption('Canvas: effects inert, the rest draws');
  const out = stage.readout();
  if (out) out.textContent = rows.join('\n');
});
