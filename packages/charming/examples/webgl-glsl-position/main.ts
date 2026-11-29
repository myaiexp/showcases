// GLSL position: each number becomes a point on a spiral, computed on the GPU
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const count = stage.preview ? 600 : 2500;
  // The datum is a plain number in 0..1. A GLSL attribute needs a number datum.
  const u = Array.from({ length: count }, (_, i) => i / count);
  const scale = Math.min(width, height) * 0.46;

  stage.loop((t) => {
    root.append(cm.clear, { fill: 'black' });
    root.data(u).append(cm.circle, {
      // The function must be named after the attribute. Interpolated numbers become uniforms.
      position: cm.glsl`vec2 position(float u) {
        float a = u * 6.2831853 * 7.0 + ${t};
        float wobble = 1.0 + 0.12 * sin(u * 40.0 - ${t} * 3.0);
        return vec2(cos(a), sin(a)) * u * wobble * ${scale} + vec2(${width / 2}, ${height / 2});
      }`,
      r: 2.5,
      fill: '#7fe7ff',
      fillOpacity: 0.55,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
