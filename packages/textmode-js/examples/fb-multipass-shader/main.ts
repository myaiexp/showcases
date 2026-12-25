// Two-pass shader pipeline: a framebuffer of letters is warped by a shader into a second framebuffer
import { textmode, type TextmodeFramebuffer, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Material shaders write the three textmode attachments. Here the glyph and colours are copied
// from the source buffer at a wavy offset, so the pass moves whole cells.
const WAVE = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_source0;
uniform sampler2D u_source1;
uniform sampler2D u_source2;
uniform float u_time;
uniform float u_amount;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
  vec2 uv = v_uv;
  uv.x += sin(uv.y * 14.0 + u_time * 2.0) * u_amount;
  o_character = texture(u_source0, uv);
  o_primaryColor = texture(u_source1, uv);
  o_secondaryColor = texture(u_source2, uv);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pass 1 draws letters into buffer A. Pass 2 runs a shader over A into buffer B. Then B is shown.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let fbA: TextmodeFramebuffer | undefined;
  let fbB: TextmodeFramebuffer | undefined;
  let wave: TextmodeShader | undefined;
  let amount = 0.04;
  stage.slider('Wave amount', { min: 0, max: 0.15, step: 0.005, value: amount, onInput: (v) => (amount = v) });

  t.setup(async () => {
    fbA = t.createFramebuffer({});
    fbB = t.createFramebuffer({});
    wave = await t.createMaterialShader(WAVE);
  });

  t.draw(() => {
    if (!fbA || !fbB || !wave) return;
    fbA.begin();
    t.clear();
    t.char('#');
    t.charColor(255, 190, 90);
    t.cellColor(20, 30, 80);
    t.rect(fbA.width * 0.7, fbA.height * 0.6);
    t.char('o');
    t.charColor(255);
    t.rect(fbA.width * 0.2, fbA.height);
    fbA.end();

    fbB.begin();
    t.clear();
    t.shader(wave);
    t.setUniforms({
      u_source0: fbA.textures[0]!,
      u_source1: fbA.textures[1]!,
      u_source2: fbA.textures[2]!,
      u_time: t.secs,
      u_amount: amount,
    });
    t.rect(fbB.width, fbB.height);
    t.resetShader();
    fbB.end();

    t.background(0);
    t.image(fbB);
  });

  return stage.dispose;
};

export default mount;
