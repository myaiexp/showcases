// Custom vertex and fragment shader: createShader() renders a procedural pattern into a framebuffer
import { textmode, type TextmodeFramebuffer, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RAMP_CHARS = ' .:-=+*#%@';

// With createShader() both stages are yours. This vertex shader maps the rectangle to clip space.
const VERT = `#version 300 es
in vec4 a_position;
in vec2 a_texCoord;
out vec2 v_uv;
void main() {
  v_uv = a_texCoord;
  // The rectangle's corners arrive as -0.5..0.5; doubling them fills clip space.
  gl_Position = vec4(a_position.xy * 2.0, 0.0, 1.0);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform float u_scale;
uniform vec3 u_ramp[10];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
  vec2 p = (v_uv - 0.5) * u_scale;
  float v = sin(p.x * 3.0 + u_time) + sin(p.y * 3.0 - u_time * 1.3) + sin(length(p) * 4.0 - u_time * 2.0);
  float k = v / 6.0 + 0.5;
  o_character = vec4(u_ramp[int(clamp(k, 0.0, 0.999) * 10.0)].xy, 0.0, 0.0);
  o_primaryColor = vec4(k, 0.4 + 0.5 * k, 1.0 - k, 1.0);
  o_secondaryColor = vec4(0.0, 0.0, 0.0, 1.0);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'createShader() takes a vertex source and a fragment source; the first draw pass fills the buffer.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let shader: TextmodeShader | undefined;
  let fb: TextmodeFramebuffer | undefined;
  let ramp: number[][] = [];
  let scale = 6;
  stage.slider('Pattern scale', { min: 1, max: 14, step: 0.5, value: scale, onInput: (v) => (scale = v) });

  t.setup(async () => {
    ramp = [...RAMP_CHARS].map((ch) => t.font.characterMap.get(ch)!.color);
    shader = await t.createShader(VERT, FRAG);
    fb = t.createFramebuffer({});
  });

  t.draw(() => {
    if (!shader || !fb) return;
    fb.begin();
    t.shader(shader);
    t.setUniforms({ u_time: t.secs, u_scale: scale, u_ramp: ramp });
    t.rect(fb.width, fb.height);
    t.resetShader();
    fb.end();
    t.background(0);
    t.image(fb);
  });

  return stage.dispose;
};

export default mount;
