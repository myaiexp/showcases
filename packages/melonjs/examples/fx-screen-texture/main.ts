// screen_texture and screen_uv: a lens that samples what is already drawn behind it
import { Application, event, Renderer, ShaderEffect, Sprite, timer, Tween } from 'melonjs';
import { paintScene } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

// GLSL only: the screen-reading builtins are spelt differently in WGSL (screen_sampler),
// and this gallery pins WebGL 2. Under WebGPU this effect would stay disabled.
const glsl = `
uniform sampler2D screenTex : screen_texture;
uniform float uTime;
uniform float uBend;
vec4 apply(vec4 color, vec2 uv) {
    // noise_uv runs 0..1 across the lens; distance from its centre makes a round window
    vec2 d = noise_uv - 0.5;
    float r = length(d);
    if (r > 0.5) return vec4(0.0);
    vec2 wob = vec2(sin(noise_uv.y * 30.0 + uTime * 3.0), cos(noise_uv.x * 30.0 + uTime * 3.0));
    vec2 bent = screen_uv + (d * (0.5 - r) * uBend) + wob * 0.004;
    vec4 seen = texture2D(screenTex, bent);
    // a pale rim so the lens reads as glass
    float rim = smoothstep(0.44, 0.5, r);
    return vec4(mix(seen.rgb, vec3(1.0), rim * 0.6), 1.0);
}
`;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  app.world.addChild(new Sprite(320, 180, { image: paintScene(640, 360) }), 1);

  // The lens is a stretched white pixel that carries the effect.
  const lens = new Sprite(160, 200, { image: Renderer.getWhitePixel() });
  lens.scale(170, 170);
  const fx = new ShaderEffect(app.renderer, glsl);
  fx.setUniform('uBend', 0.6);
  lens.addPostEffect(fx);
  app.world.addChild(lens, 2);

  new Tween(lens.pos)
    .to({ x: 480 }, { duration: 3200, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
    .start();
  event.on(event.GAME_UPDATE, () => fx.setTime(timer.getTime() / 1000));

  slider(stage.bar, 'bend', [-2, 2, 0.05], 0.6, (v) => fx.setUniform('uBend', v));
  stage.caption('uniform sampler2D screenTex : screen_texture');
});
