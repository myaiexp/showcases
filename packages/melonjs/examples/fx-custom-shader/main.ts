// A custom ShaderEffect: a GLSL body and its WGSL twin, one set of uniform names
import { Application, event, ShaderEffect, Sprite, timer } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

// No backtick anywhere in a shader body, comments included: it is a template literal.
const glsl = `
uniform float uTime;
uniform float uStrength;
vec4 apply(vec4 color, vec2 uv) {
    // slide the lookup sideways by a sine of the row, then shift hue-ish by time
    vec2 p = uv + vec2(sin(uv.y * 24.0 + uTime * 3.0) * 0.03 * uStrength, 0.0);
    vec4 c = texture2D(uSampler, p);
    float k = 0.5 + 0.5 * sin(uTime * 2.0 + uv.x * 6.0);
    c.rgb = mix(c.rgb, vec3(c.b, c.r, c.g), k * uStrength);
    return c * color.a;
}
`;
const wgsl = `
struct Fx { uTime : f32, uStrength : f32, };
@group(3) @binding(0) var<uniform> fx : Fx;
fn apply(color : vec4f, uv : vec2f) -> vec4f {
    let p = uv + vec2f(sin(uv.y * 24.0 + fx.uTime * 3.0) * 0.03 * fx.uStrength, 0.0);
    var c = textureSampleLevel(uTexture, uSampler, p, 0.0);
    let k = 0.5 + 0.5 * sin(fx.uTime * 2.0 + uv.x * 6.0);
    c = vec4f(mix(c.rgb, vec3f(c.b, c.r, c.g), k * fx.uStrength), c.a);
    return c * color.a;
}
`;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#10141f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#10141f');

  const orb = new Sprite(320, 180, { image: paintOrb(220, 190) });
  // The renderer compiles the body that matches its language; with none it stays disabled.
  const fx = new ShaderEffect(app.renderer, { glsl, wgsl });
  fx.setUniform('uStrength', 1);
  orb.addPostEffect(fx);
  app.world.addChild(orb, 1);

  // setTime wants seconds and does nothing unless the shader declares uTime.
  event.on(event.GAME_UPDATE, () => fx.setTime(timer.getTime() / 1000));

  slider(stage.bar, 'uStrength', [0, 2, 0.05], 1, (v) => fx.setUniform('uStrength', v));
  stage.caption(`shaderLanguage: ${app.renderer.shaderLanguage}`);
});
