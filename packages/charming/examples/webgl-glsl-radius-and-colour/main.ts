// GLSL r and fill: a float and a vec4 computed per circle on the GPU, x and y from JavaScript
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const size = stage.preview ? 20 : 26;
  const cols = Math.floor(width / size);
  const rows = Math.floor(height / size);
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  const ox = (width - cols * size) / 2 + size / 2;
  const oy = (height - rows * size) / 2 + size / 2;

  stage.loop((t) => {
    root.append(cm.clear, { fill: 'black' });
    root.data(cells).append(cm.circle, {
      x: (i: number) => ox + (i % cols) * size,
      y: (i: number) => oy + Math.floor(i / cols) * size,
      // float r(float i): the datum is the cell index.
      r: cm.glsl`float r(float i) {
        float col = mod(i, ${cols});
        float row = floor(i / ${cols});
        return ${size} * (0.5 + 0.4 * sin(col * 0.5 + row * 0.35 - ${t} * 2.5));
      }`,
      // vec4 fill(float i): red, green, blue and alpha in 0..1.
      fill: cm.glsl`vec4 fill(float i) {
        float col = mod(i, ${cols});
        float row = floor(i / ${cols});
        float w = sin(col * 0.5 + row * 0.35 - ${t} * 2.5);
        return vec4(0.35 + 0.35 * w, 0.6 - 0.2 * w, 1.0 - 0.3 * w, 1.0);
      }`,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
