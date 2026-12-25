// Plugin composite output: a plugin mirrors the whole composited scene through the compositeOutput hook
import { textmode, type TextmodeFramebuffer, type TextmodePlugin, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const VERT = `#version 300 es
in vec4 a_position;
in vec2 a_texCoord;
out vec2 v_uv;
void main() {
  v_uv = a_texCoord;
  gl_Position = vec4(a_position.xy * 2.0, 0.0, 1.0);
}`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_texture;
uniform float u_mirror;
in vec2 v_uv;
out vec4 fragColor;
void main() {
  vec2 uv = v_uv;
  // Fold the right half onto the left one when the mirror is on.
  if (u_mirror > 0.5 && uv.x > 0.5) uv.x = 1.0 - uv.x;
  fragColor = texture(u_texture, uv);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'compositeOutput sees the image after every layer is blended, before filters and presentation.' });
  let mirror = true;
  stage.toggle('Mirror the composite', { checked: true, onChange: (v) => (mirror = v) });
  if (stage.preview) stage.every(2000, (i) => (mirror = i % 2 === 0));

  const MirrorPlugin: TextmodePlugin = {
    name: 'mirror',
    install(t, context) {
      let shader: TextmodeShader;
      let output: TextmodeFramebuffer;
      context.on('preSetup', async () => {
        shader = await t.createShader(VERT, FRAG);
        output = t.createFramebuffer({ width: 1, height: 1, attachments: 1, depth: false });
      });
      context.on('compositeOutput', (input) => {
        // The source and destination must be different framebuffers.
        output.resize(input.width, input.height);
        t.push();
        let begun = false;
        try {
          output.begin();
          begun = true;
          t.shader(shader);
          t.setUniforms({ u_texture: input.textures[0]!, u_mirror: mirror ? 1 : 0 });
          t.rect(output.width, output.height);
        } finally {
          try {
            if (begun) output.end();
          } finally {
            t.pop();
          }
        }
        return output;
      });
    },
  };

  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [MirrorPlugin] }));
  const dots = t.layers.add({ blendMode: t.BLEND_SCREEN });

  t.draw(() => {
    t.background(10, 12, 34);
    t.char('#');
    t.charColor(255, 190, 90);
    t.translate(Math.sin(t.secs) * t.grid!.cols * 0.25 - t.grid!.cols * 0.15, 0);
    t.rect(t.grid!.cols * 0.2, t.grid!.rows * 0.5);
  });
  dots.draw(() => {
    t.clear();
    t.char('o');
    t.charColor(90, 220, 255);
    t.translate(-dots.grid!.cols * 0.3, Math.sin(t.secs * 2) * dots.grid!.rows * 0.3);
    t.ellipse(dots.grid!.rows * 0.3, dots.grid!.rows * 0.3);
  });

  return stage.dispose;
};

export default mount;
