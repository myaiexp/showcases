// Custom registered filter: a GLSL duotone registered with t.filters.register() and tuned through named parameters
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A filter is a fragment shader over the rendered image: u_texture is the image, v_uv the position.
const DUOTONE = `#version 300 es
precision highp float;
uniform sampler2D u_texture;
uniform vec3 u_dark;
uniform vec3 u_light;
uniform float u_amount;
in vec2 v_uv;
out vec4 fragColor;
void main() {
  vec4 c = texture(u_texture, v_uv);
  float luma = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  fragColor = vec4(mix(c.rgb, mix(u_dark, u_light, luma), u_amount), c.a);
}`;

const hex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'register() maps each uniform to a public parameter name and a default.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let ready = false;
  let dark = '#1a0a4a';
  let light = '#ffc84a';
  let amount = 1;
  t.setup(async () => {
    await t.filters.register('duotone', DUOTONE, {
      u_amount: ['amount', 1],
      u_dark: ['dark', [0.1, 0.04, 0.3]],
      u_light: ['light', [1, 0.8, 0.3]],
    });
    ready = true;
  });
  stage.color('shadows', { value: dark, onInput: (v) => (dark = v) });
  stage.color('highlights', { value: light, onInput: (v) => (light = v) });
  stage.slider('amount', { min: 0, max: 1, step: 0.05, value: amount, onInput: (v) => (amount = v) });

  // A colourful moving scene for the filter to work on.
  const scene = (): void => {
    t.background(12, 16, 40);
    const { cols, rows } = t.grid!;
    t.char("#");
    t.charColor(255, 210, 120);
    t.cellColor(90, 30, 60);
    t.rect(cols * 0.5, rows * 0.4);
    for (let i = 0; i < 3; i++) {
      const a = t.secs * (0.8 + i * 0.3) + i * 2.1;
      t.push();
      t.translate(Math.cos(a) * cols * 0.28, Math.sin(a) * rows * 0.3);
      t.char("@*o"[i]!);
      t.charColor([90, 255, 160][(i + 1) % 3]!, [255, 120, 200][i]!, [255, 90, 120][(i + 2) % 3]!);
      t.cellColor(10, 40 + i * 30, 90);
      t.ellipse(rows * 0.22, rows * 0.22);
      t.pop();
    }
  };

  t.draw(() => {
    scene();
    if (stage.preview) amount = 0.5 + 0.5 * Math.sin(t.secs * 1.5);
    if (ready) t.filter('duotone', { amount, dark: hex(dark), light: hex(light) });
  });

  return stage.dispose;
};

export default mount;
