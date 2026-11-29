// GLSL on rects: bar position and size computed per index on the GPU
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const n = stage.preview ? 70 : 200;
  const bars = Array.from({ length: n }, (_, i) => i);
  const slot = width / n;

  stage.loop((t) => {
    // Each bar's height is the same expression in two functions: y = H - height.
    root.append(cm.clear, { fill: 'black' });
    root.data(bars).append(cm.rect, {
      x: cm.glsl`float x(float i) { return i * ${slot}; }`,
      y: cm.glsl`float y(float i) {
        return ${height} - ${height} * (0.5 + 0.45 * sin(i * 0.11 + ${t} * 2.0) * cos(i * 0.043 - ${t}));
      }`,
      width: cm.glsl`float width(float i) { return ${slot} - 1.0; }`,
      height: cm.glsl`float height(float i) {
        return ${height} * (0.5 + 0.45 * sin(i * 0.11 + ${t} * 2.0) * cos(i * 0.043 - ${t}));
      }`,
      fill: (i: number) => `hsl(${200 + (i / n) * 140}, 80%, 60%)`,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
