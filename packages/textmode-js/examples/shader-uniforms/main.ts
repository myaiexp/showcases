// Shader uniforms: setUniforms() sends a time, a centre point and a frequency to a full-screen shader
import { textmode, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RAMP_CHARS = ' .:-=+*#%@';

const RINGS = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform vec2 u_center;
uniform float u_freq;
uniform vec3 u_tint;
uniform vec3 u_ramp[10];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
  float d = distance(v_uv, u_center);
  float ring = sin(d * u_freq - u_time * 3.0) * 0.5 + 0.5;
  o_character = vec4(u_ramp[int(ring * 9.99)].xy, 0.0, 0.0);
  o_primaryColor = vec4(u_tint * (0.3 + 0.7 * ring), 1.0);
  o_secondaryColor = vec4(0.0, 0.0, 0.04, 1.0);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the mouse: its position is sent to the shader as u_center.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  // Cards have no pointer, so a scripted mouse moves instead.
  stage.ghost(t);

  let shader: TextmodeShader | undefined;
  let ramp: number[][] = [];
  let freq = 30;
  stage.slider('Ring frequency', { min: 5, max: 80, step: 1, value: freq, onInput: (v) => (freq = v) });

  t.setup(async () => {
    ramp = [...RAMP_CHARS].map((ch) => t.font.characterMap.get(ch)!.color);
    shader = await t.createMaterialShader(RINGS);
  });

  t.draw(() => {
    t.background(0);
    if (!shader) return;
    const { cols, rows } = t.grid!;
    t.shader(shader);
    // setUniforms() sets several at once; arrays become vec2 and vec3 values.
    t.setUniforms({
      u_time: t.secs,
      u_center: [0.5 + t.mouse.x / cols, 0.5 + t.mouse.y / rows],
      u_freq: freq,
      u_ramp: ramp,
      u_tint: [0.4 + 0.6 * Math.sin(t.secs * 0.5) ** 2, 0.8, 1],
    });
    t.rect(cols, rows);
    t.resetShader();
  });

  return stage.dispose;
};

export default mount;
